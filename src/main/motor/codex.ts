// La frontera con Codex (frente OpenAI, T-175, D-240): habla con `codex app-server` por JSON-RPC, una línea por
// mensaje, como la app de Codex y su extensión de VS Code (S-10, research/codex-app-server.md). Nada fuera de
// `motor/` conoce este protocolo. Las conversaciones y los modelos de Codex llevan el prefijo `codex:` en su id: así
// el repartidor (repartidor.ts) sabe a quién mandar cada cosa.

import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'
import { dirname, isAbsolute, join, relative } from 'node:path'
import { createInterface } from 'node:readline'
import { CONECTOR_PC, type ConectorSesion, type EstadoConector } from '../../compartido/capacidades'
import { ahoraDeArchivo, ahoraDeComando, ahoraDeIridium, pasoDeEnlaces } from '../../compartido/en-vivo'
import {
  type AjusteIa,
  type ContextoConversacion,
  type CuentaCodexVista,
  ESFUERZOS,
  type Esfuerzo,
  type ModeloIa,
  PREFIJO_CODEX,
  type VentanaCodex,
} from '../../compartido/puente'
import {
  codexUsaLaPc,
  ESPERA_PC_MAX_MS,
  HERRAMIENTAS_PC_CODEX,
  sesionPcCodex,
} from '../../compartido/turno-pc'
import { CONECTOR_IRIDIUM } from '../core/mcp-iridium'
import { tituloSinLoDeIridium } from '../core/sesiones'
import { calentar } from '../infra/lanzar-aparte'
import { type ConexionIridium, RUTA_MCP, RUTA_TURNO_PC } from '../infra/mcp-iridium'
import type {
  ConversacionGuardada,
  EventoMotor,
  FallaMotor,
  FotoMotor,
  MensajeMotor,
  OpcionesSesion,
  SesionMotor,
  TurnoPcMotor,
} from './motor'

/** Por dónde viajan las líneas: el proceso de verdad o un servidor simulado (las pruebas). */
export interface TransporteCodex {
  escribir(linea: string): void
  alLinea(escuchar: (linea: string) => void): void
  /** El proceso terminó (o no pudo arrancar). */
  alCerrar(escuchar: (motivo: string) => void): void
  cerrar(): void
}

/** Lo que el repartidor le pide a Codex: menos que un `Motor`, porque lo demás lo sigue dando Claude. */
export interface MotorCodex {
  /** La cuenta de ChatGPT con sus modelos y su uso, sin gastar; null si Codex no está o no tiene cuenta de ChatGPT. */
  cuenta(): Promise<(CuentaCodexVista & { modelos: ModeloIa[] }) | null>
  abrir(opciones: OpcionesSesion, alEvento: (e: EventoMotor) => void): SesionMotor
  conversaciones(carpeta: string): Promise<ConversacionGuardada[]>
  mensajes(carpeta: string, id: string): Promise<MensajeMotor[]>
  /**
   * Los conectores de Codex (OA-I3), sin gastar, con el prefijo `codex:` en el nombre; sin los que traen la PC y el
   * navegador de Codex, que siguen los interruptores de Iridium.
   */
  capacidades(): Promise<ConectorSesion[]>
  /** Inicia sesión en un conector de Codex (sin el prefijo): abre el navegador y termina cuando el usuario terminó. */
  conectar(nombre: string): Promise<void>
  /** Inicia sesión con la cuenta de ChatGPT (OA-I3): abre el navegador; true si quedó con sesión. */
  iniciarSesion(): Promise<boolean>
  cerrar(): void
}

/**
 * Lo que se suma a la instrucción de cada sesión de Codex (frente Demo, investigación): en Windows, Codex edita con
 * PowerShell 5.1, que lee y escribe los archivos UTF-8 sin BOM en otra codificación y rompe los acentos de los documentos
 * (`sesiÃ³n`). Con apply_patch no pasa.
 */
export const INSTRUCCION_UTF8_CODEX =
  'Los archivos del proyecto son UTF-8 sin BOM. Para crearlos o cambiarlos usa apply_patch; nunca Get-Content, ' +
  'Set-Content ni Out-File de PowerShell, que los leen y escriben en otra codificación y rompen los acentos.'

/**
 * Lo que se suma con «Usar la PC» prendido: el mismo aviso que recibe Claude con su conector `pc` (sdk.ts › AVISO_PC),
 * para el uso de la PC de Codex (T-176).
 */
export const AVISO_PC_CODEX =
  'Al usar la PC: Windows puede estar en español y los atajos de las apps cambian (en el Bloc de notas, Ctrl+A abre ' +
  'un archivo y Ctrl+E selecciona todo). Ante la duda, usa el menú o mira con una captura antes de seguir.'

/**
 * La instrucción de una sesión de Codex: la de Iridium, la de los acentos, el aviso de la PC si la usa y, si hay, las
 * instrucciones globales del usuario (`~/.claude/CLAUDE.md`), que Claude carga solo y Codex no (D-263).
 */
export function instruccionDeCodex(instruccion: string, globales: string | null, pc = false): string {
  const base = `${instruccion} ${INSTRUCCION_UTF8_CODEX}${pc ? ` ${AVISO_PC_CODEX}` : ''}`
  const texto = globales?.replace(/^﻿/, '').trim()
  return texto ? `${base}\n\nLas instrucciones del usuario para cualquier proyecto:\n\n${texto}` : base
}

/** Los complementos de Codex que usan la PC: van solo con «Usar la PC» prendido (OA-I3, D-245). */
export const PLUGINS_PC_CODEX = ['computer-use@openai-bundled', 'unified-computer-use@openai-bundled']
/** Los complementos de Codex que usan el navegador: van solo con «Navegador» prendido (D-245). */
export const PLUGINS_NAVEGADOR_CODEX = ['chrome@openai-bundled', 'browser@openai-bundled']

/**
 * Lo que se le cambia a la configuración de Codex solo en esta conversación (`config` de `thread/start` y
 * `thread/resume`): la PC y el navegador apagados si sus interruptores lo están, y los conectores apagados en Iridium.
 * null si no hay nada que cambiar.
 */
export function configDeSesion(
  o: Pick<OpcionesSesion, 'apagados' | 'navegador' | 'pcPrendida'>,
  iridium: ConexionIridium | null = null,
): Json | null {
  const plugins = [...(o.pcPrendida ? [] : PLUGINS_PC_CODEX), ...(o.navegador ? [] : PLUGINS_NAVEGADOR_CODEX)]
  const conectores = (o.apagados ?? []).filter((n) => n.startsWith(PREFIJO_CODEX)).map(sinPrefijo)
  const config: Json = {}
  if (plugins.length) config.plugins = Object.fromEntries(plugins.map((p) => [p, { enabled: false }]))
  const servidores: Json = Object.fromEntries(conectores.map((n) => [n, { enabled: false }]))
  // El conector de Iridium (T-118), solo en esta conversación: por HTTP, con la llave del proyecto.
  if (iridium)
    servidores[CONECTOR_IRIDIUM] = {
      url: iridium.url,
      http_headers: { Authorization: `Bearer ${iridium.llave}` },
    }
  if (Object.keys(servidores).length) config.mcp_servers = servidores
  return Object.keys(config).length ? config : null
}

/** Lo que hace falta de la app de escritorio de Codex para su consola de la PC (T-264, `infra/codex-escritorio.ts`). */
export interface CodexEscritorio {
  /** Su carpeta `resources` de hoy, con `cua_node\bin\node_repl.exe`. */
  recursos: string
  /** La definición de la consola del complemento de la PC (`cua_repl`), como la guarda Codex; null si no hay. */
  cua: Json | null
}

/** Una carpeta `resources` de la app de escritorio de Codex, de cualquier versión, dentro de un texto. */
const RECURSOS_CODEX = /[A-Za-z]:\\[^"';\r\n]*?\\OpenAI\.Codex_\d[^\\"';\r\n]*\\app\\resources/g

/**
 * Cambia, en todos los textos de una definición, la carpeta de la app de Codex de otra versión por la de hoy. Saca los
 * campos vacíos (`null`): Codex los devuelve al leer su configuración pero no los acepta de vuelta.
 */
function conRecursos(valor: Json, recursos: string): Json {
  if (typeof valor === 'string') return valor.replace(RECURSOS_CODEX, () => recursos)
  if (Array.isArray(valor)) return valor.map((v) => conRecursos(v, recursos))
  if (valor && typeof valor === 'object')
    return Object.fromEntries(
      Object.entries(valor)
        .filter(([, v]) => v !== null && v !== undefined)
        .map(([k, v]) => [k, conRecursos(v, recursos)]),
    )
  return valor
}

/**
 * Una consola de JavaScript de Codex puesta al día para esta conversación (T-264, S-15): con la carpeta de la app de
 * escritorio de hoy (la que dejó escrita puede ser de una versión que ya no está, y entonces no arranca). Con la PC, usa
 * su propio ayudante en lugar del que abre la app de escritorio (`SKY_CUA_NATIVE_PIPE` en 0): así usa la PC aunque esa
 * app esté cerrada. Sin la PC, se queda sin ninguno de los dos (el de la app sin su tubo, y el propio no lo acepta con
 * el 1): sigue sirviendo para el navegador, pero no llega a la PC aunque la app de escritorio esté abierta (D-245).
 */
export function consolaAlDia(definicion: Json, recursos: string, pc: boolean): Json {
  const d = conRecursos(definicion, recursos)
  if (!d.env || typeof d.env !== 'object') return pc ? { ...d, env: { SKY_CUA_NATIVE_PIPE: '0' } } : d
  const { SKY_CUA_NATIVE_PIPE_DIRECTORY: _sinTubo, ...env } = d.env
  return { ...d, env: { ...env, SKY_CUA_NATIVE_PIPE: pc ? '0' : '1' } }
}

/**
 * Las consolas de Codex que se cambian solo en esta conversación (`mcp_servers` de su configuración): la general
 * (`node_repl`, de la configuración del usuario), siempre que esté, porque también es la del navegador; y la del
 * complemento de la PC (`cua_repl`), solo con «Usar la PC» prendido (si no, ese complemento va apagado). null si no hay
 * nada que cambiar.
 */
export function consolasDeSesion(
  general: Json | null,
  escritorio: CodexEscritorio | null,
  pc: boolean,
): Json | null {
  if (!escritorio) return null
  const servidores: Json = {}
  if (general?.command) servidores.node_repl = consolaAlDia(general, escritorio.recursos, pc)
  if (pc && escritorio.cua?.command)
    servidores.cua_repl = consolaAlDia(escritorio.cua, escritorio.recursos, true)
  return Object.keys(servidores).length ? servidores : null
}

/** El curl que trae Windows (desde Windows 10): el hook del turno de la PC lo usa para hablar con Iridium. */
export function rutaCurl(): string {
  return join(process.env.SystemRoot ?? 'C:\\Windows', 'System32', 'curl.exe')
}

/**
 * El hook del turno de la PC para Codex (T-234, D-279): antes de su consola de JavaScript, con la que usa la PC, manda
 * lo que recibe al servidor de Iridium con la llave del proyecto y espera la respuesta. La PC se pide solo si el código
 * usa `sky` (el navegador usa la misma consola); si la tiene otra conversación, la herramienta espera y, si esperó de
 * más, la IA lee por qué. Va en la configuración de esta conversación, sin tocar la de Codex.
 */
export function hooksTurnoPc(iridium: ConexionIridium, curl = rutaCurl()): Json {
  const url = iridium.url.endsWith(RUTA_MCP)
    ? `${iridium.url.slice(0, -RUTA_MCP.length)}${RUTA_TURNO_PC}`
    : `${iridium.url}${RUTA_TURNO_PC}`
  const espera = Math.ceil(ESPERA_PC_MAX_MS / 1000) + 60
  // Codex corre el hook con PowerShell (S-14): un comando que empieza con comillas es un texto, no un programa, y
  // `@-` suelto es otra cosa. Así se lee igual en PowerShell y en cmd. Una ruta con espacios va con `&` (PowerShell).
  const programa = /\s/.test(curl) ? `& "${curl}"` : curl
  const comando =
    `${programa} -s --fail --max-time ${espera} -X POST -H "Content-Type: application/json" ` +
    `-H "Authorization: Bearer ${iridium.llave}" --data-binary "@-" ${url}`
  return {
    PreToolUse: [
      {
        matcher: HERRAMIENTAS_PC_CODEX.source,
        // Si Iridium no contesta, la herramienta no corre: mejor eso que dos IA con el mouse a la vez (como Claude).
        hooks: [{ type: 'command', command: comando, timeout: espera + 30, onFailure: 'block' }],
      },
    ],
  }
}

/**
 * Codex corre un hook puesto por la conversación solo si es «de confianza»: su huella tiene que estar en
 * `hooks.state` (S-14). La huella la calcula Codex; se aprende abriendo una conversación efímera, sin turno ni gasto,
 * y se recuerda mientras dure la conexión. Si no se puede, la conversación va sin el hook (como antes de T-234).
 */
export async function conConfianza(
  c: Pick<Conexion, 'pedir'>,
  cwd: string,
  config: Json | null,
  recordadas: Map<string, Json>,
): Promise<Json | null> {
  if (!config?.hooks) return config
  const clave = `${cwd}|${JSON.stringify(config.hooks)}`
  let estado = recordadas.get(clave)
  if (!estado) {
    try {
      const t = await c.pedir('thread/start', {
        cwd,
        ephemeral: true,
        approvalPolicy: 'never',
        sandbox: 'read-only',
        config: { hooks: config.hooks },
      })
      const hilo = String(t.thread.id)
      const lista = await c.pedir('hooks/list', { threadId: hilo })
      void c.pedir('thread/unsubscribe', { threadId: hilo }).catch(() => null)
      const propios = ((lista?.data ?? []) as Json[])
        .flatMap((d) => (d.hooks ?? []) as Json[])
        .filter((h) => h.source === 'sessionFlags' && typeof h.key === 'string' && h.currentHash)
      if (!propios.length) throw new Error('Codex no mostró el hook')
      estado = Object.fromEntries(propios.map((h) => [h.key, { trusted_hash: h.currentHash }]))
      recordadas.set(clave, estado)
    } catch {
      const { hooks: _sinHooks, ...resto } = config
      return Object.keys(resto).length ? resto : null
    }
  }
  return { ...config, hooks: { ...config.hooks, state: estado } }
}

/** Un conector de `mcpServerStatus/list` en palabras de Iridium; null si es de la PC, del navegador o de Codex mismo. */
export function conectorDeCodex(s: Json): ConectorSesion | null {
  if (typeof s?.name !== 'string') return null
  // El conector de Iridium es de Iridium, no del usuario (T-118).
  if (s.name === CONECTOR_IRIDIUM) return null
  // Los complementos que trae Codex (la PC, el navegador, sus herramientas propias) no son conectores del usuario.
  if (typeof s.pluginId === 'string' && s.pluginId.endsWith('@openai-bundled')) return null
  const estado: EstadoConector =
    s.runtimeStatus === 'disabled'
      ? 'apagado-afuera'
      : s.authStatus === 'notLoggedIn' || s.runtimeStatus === 'authenticationRequired'
        ? 'falta-sesion'
        : s.toolsError || s.runtimeStatus === 'failed'
          ? 'falla'
          : 'conectado'
  return { nombre: `${PREFIJO_CODEX}${s.name}`, estado }
}

export interface OpcionesCodex {
  /** Abre el transporte; sin él, `codex.exe app-server` del paquete `@openai/codex`. */
  transporte?: () => TransporteCodex
  /** Las carpetas de los complementos de Iridium (D-086): sus `skills/` se le ofrecen a Codex (S-10). */
  plugins?: string[]
  /** Cuánto se espera una respuesta antes de darla por perdida (ms). */
  esperaMs?: number
  /** Abre una página en el navegador del usuario (iniciar sesión con ChatGPT o en un conector, OA-I3). */
  abrirEnNavegador?: (url: string) => Promise<void>
  /** Cuánto se espera a que el usuario termine de iniciar sesión en el navegador (ms). */
  esperaSesionMs?: number
  /** Las instrucciones globales del usuario (las de Claude, D-263), leídas al empezar cada sesión; null si no hay. */
  instruccionesUsuario?: () => Promise<string | null>
  /**
   * Las carpetas con las skills propias del usuario, las que Claude carga de `~/.claude/skills` como enlaces (T-176);
   * se leen al empezar cada sesión.
   */
  skillsPropias?: () => Promise<string[]>
  /**
   * La carpeta de las skills de un proyecto (`.claude/skills`, que Claude carga solo en él y Codex no); null si no
   * tiene (T-176).
   */
  skillsDelProyecto?: (carpeta: string) => Promise<string | null>
  /** El conector de Iridium (T-118) para las conversaciones de una carpeta; sin él, o null, van sin el conector. */
  iridium?: (carpeta: string) => ConexionIridium | null
  /**
   * Una IA por vez usa la PC (T-234, D-279): con «Usar la PC» prendido y el conector de Iridium, la conversación lleva
   * el hook que pide el turno; al terminar cada turno (o al detenerla) lo suelta. Sin esto, como antes.
   */
  turnoPc?: Pick<TurnoPcMotor, 'soltar'>
  /** El curl del hook (las pruebas); si no, el de Windows. */
  curl?: string
  /**
   * La app de escritorio de Codex, para poner al día su consola de la PC en cada conversación (T-264); null si no está.
   * Sin esto, las consolas van como las dejó escritas Codex.
   */
  codexEscritorio?: () => Promise<CodexEscritorio | null>
}

/** El `codex.exe` que trae el paquete `@openai/codex` (versión fija). En la app armada, fuera del `app.asar`. */
export function rutaCodex(): string | null {
  try {
    const requerir = createRequire(import.meta.url)
    const paquete = requerir.resolve('@openai/codex/package.json')
    const nativo = createRequire(paquete).resolve('@openai/codex-win32-x64/package.json')
    const exe = join(dirname(nativo), 'vendor', 'x86_64-pc-windows-msvc', 'bin', 'codex.exe')
    return exe.replace(/app\.asar([\\/])/, 'app.asar.unpacked$1')
  } catch {
    return null
  }
}

function transporteProceso(exe: string): TransporteCodex {
  const p = spawn(exe, ['app-server'], { stdio: ['pipe', 'pipe', 'ignore'], windowsHide: true })
  const cierres: ((m: string) => void)[] = []
  let cerrado = false
  const avisar = (m: string) => {
    if (cerrado) return
    cerrado = true
    for (const c of cierres) c(m)
  }
  p.on('error', (e) => avisar(e.message))
  p.on('exit', (code) => avisar(`Codex terminó (código ${String(code)})`))
  p.stdin.on('error', () => {})
  const lineas = createInterface({ input: p.stdout })
  return {
    escribir: (l) => {
      if (!cerrado) p.stdin.write(`${l}\n`)
    },
    alLinea: (f) => lineas.on('line', f),
    alCerrar: (f) => cierres.push(f),
    cerrar: () => {
      p.kill()
    },
  }
}

// biome-ignore lint/suspicious/noExplicitAny: los mensajes del protocolo llegan como JSON sin tipo.
type Json = any

/** Una conexión con el App Server: pedidos con su respuesta y los avisos repartidos por conversación. */
class Conexion {
  private siguiente = 0
  private readonly esperando = new Map<number, { ok: (r: Json) => void; mal: (e: Error) => void }>()
  private readonly oyentes = new Set<(metodo: string, params: Json) => void>()
  private readonly alCaer = new Set<(motivo: string) => void>()
  cerrada = false
  readonly lista: Promise<void>
  /** Las raíces de skills que tiene puestas, para no volver a mandarlas iguales. */
  private raices = ''

  constructor(
    private readonly t: TransporteCodex,
    private readonly esperaMs: number,
    raicesSkills: string[],
  ) {
    t.alLinea((l) => this.recibir(l))
    t.alCerrar((motivo) => {
      this.cerrada = true
      for (const e of this.esperando.values()) e.mal(new Error(motivo))
      this.esperando.clear()
      for (const f of this.alCaer) f(motivo)
    })
    this.lista = (async () => {
      await this.pedir('initialize', {
        clientInfo: { name: 'iridium', title: 'Iridium', version: '1' },
        capabilities: null,
      })
      this.t.escribir(JSON.stringify({ method: 'initialized' }))
      await this.ponerRaices(raicesSkills)
    })()
    // Si no llegó a estar lista (tardó de más al arrancar), se descarta: la próxima vez se abre otra. Antes quedaba
    // guardada con su error y Codex no volvía hasta reabrir Iridium (T-341).
    this.lista.catch(() => {
      this.cerrada = true
      this.t.cerrar()
    })
  }

  /** Las carpetas de skills que se le suman a Codex (S-10, T-176), si cambiaron. Valen para toda la conexión. */
  async ponerRaices(raices: readonly string[]): Promise<void> {
    const clave = raices.join('\n')
    if (clave === this.raices) return
    this.raices = clave
    await this.pedir('skills/extraRoots/set', { extraRoots: raices }).catch(() => null)
  }

  private recibir(linea: string): void {
    let m: Json
    try {
      m = JSON.parse(linea)
    } catch {
      return
    }
    if (m.id !== undefined && m.method === undefined) {
      const e = this.esperando.get(m.id)
      if (!e) return
      this.esperando.delete(m.id)
      if (m.error) e.mal(new Error(String(m.error.message ?? 'falla de Codex')))
      else e.ok(m.result)
      return
    }
    if (m.id !== undefined && m.method) {
      // Un pedido del servidor (un permiso, una pregunta): en *bypass* no tendría que llegar; Iridium no los contesta
      // con un sí, para que nada pase sin que el usuario lo sepa.
      this.t.escribir(
        JSON.stringify({
          id: m.id,
          error: { code: -32601, message: 'Iridium no responde pedidos de Codex' },
        }),
      )
      return
    }
    if (m.method) for (const o of this.oyentes) o(m.method, m.params ?? {})
  }

  pedir(metodo: string, params: Json): Promise<Json> {
    if (this.cerrada) return Promise.reject(new Error('Codex no está corriendo'))
    const id = ++this.siguiente
    return new Promise((ok, mal) => {
      const reloj = setTimeout(() => {
        this.esperando.delete(id)
        mal(new Error(`Codex no respondió a ${metodo}`))
      }, this.esperaMs)
      this.esperando.set(id, {
        ok: (r) => {
          clearTimeout(reloj)
          ok(r)
        },
        mal: (e) => {
          clearTimeout(reloj)
          mal(e)
        },
      })
      this.t.escribir(JSON.stringify({ id, method: metodo, params }))
    })
  }

  escuchar(f: (metodo: string, params: Json) => void): () => void {
    this.oyentes.add(f)
    return () => this.oyentes.delete(f)
  }

  alTerminar(f: (motivo: string) => void): () => void {
    this.alCaer.add(f)
    return () => this.alCaer.delete(f)
  }

  cerrar(): void {
    this.t.cerrar()
  }
}

const sinPrefijo = (id: string) => (id.startsWith(PREFIJO_CODEX) ? id.slice(PREFIJO_CODEX.length) : id)
const esEsfuerzo = (e: unknown): e is Esfuerzo => (ESFUERZOS as readonly unknown[]).includes(e)

/** Un modelo de `model/list` en palabras de Iridium. */
export function modeloDeCodex(m: Json): ModeloIa {
  const esfuerzos = ((m.supportedReasoningEfforts ?? []) as Json[])
    .map((e) => (typeof e === 'string' ? e : e?.reasoningEffort))
    .filter(esEsfuerzo)
  return {
    id: `${PREFIJO_CODEX}${m.id}`,
    nombre: String(m.displayName || m.id),
    descripcion: String(m.description ?? ''),
    esfuerzos,
    modeloReal: m.model ?? m.id,
    esfuerzoPredeterminado: esEsfuerzo(m.defaultReasoningEffort) ? m.defaultReasoningEffort : null,
    motor: 'codex',
  }
}

/** Una ventana de `rateLimits` (`primary` o `secondary`) como la lee Iridium; null si no viene. */
function ventanaDe(r: Json, cual: 'primary' | 'secondary'): VentanaCodex | null {
  const p = r?.rateLimits?.[cual]
  if (!p || typeof p.usedPercent !== 'number') return null
  return {
    usado: p.usedPercent,
    libera: typeof p.resetsAt === 'number' ? p.resetsAt * 1000 : null,
    agotada: p.usedPercent >= 100 || (cual === 'primary' && Boolean(r.rateLimits.rateLimitReachedType)),
    minutos: typeof p.windowDurationMins === 'number' ? p.windowDurationMins : null,
  }
}

/** El uso de la cuenta (`rateLimits`): la ventana principal de Codex. */
export function usoDe(r: Json): CuentaCodexVista['uso'] {
  const v = ventanaDe(r, 'primary')
  if (!v) return null
  return { usado: v.usado, libera: v.libera, agotada: v.agotada }
}

/** Las ventanas de uso de la cuenta, la principal primero, con lo que dura cada una (R-185). */
export function ventanasDe(r: Json): VentanaCodex[] {
  return [ventanaDe(r, 'primary'), ventanaDe(r, 'secondary')].filter((v): v is VentanaCodex => v !== null)
}

/** La falla de un turno en los motivos de Iridium (F-5). */
export function fallaDe(error: Json): FallaMotor {
  const info = error?.codexErrorInfo
  if (info === 'usageLimitExceeded' || info === 'rateLimitExceeded')
    return { tipo: 'uso-agotado', libera: null }
  if (
    info &&
    typeof info === 'object' &&
    ('httpConnectionFailed' in info || 'responseStreamConnectionFailed' in info)
  )
    return { tipo: 'sin-conexion' }
  if (info === 'unauthorized' || (info && typeof info === 'object' && 'unauthorized' in info))
    return { tipo: 'sin-sesion' }
  // Una sesión vencida o usada en otra PC puede llegar solo como texto (T-341).
  if (
    /access token could not be refreshed|(log|sign) in again|401 unauthorized/i.test(
      String(error?.message ?? ''),
    )
  )
    return { tipo: 'sin-sesion' }
  return { tipo: 'falla' }
}

/** Codex ya no tiene la conversación (se borró o se archivó desde su app): `thread/resume` o `thread/read` lo dicen. */
export function esConversacionPerdida(motivo: string): boolean {
  return /no rollout found|thread not loaded|invalid session id|thread not found/i.test(motivo)
}

const corto = (t: string) => (t.length > 120 ? `${t.slice(0, 117)}…` : t)

/** El comando que corrió, sin el `powershell -Command "…"` con que lo envuelve Codex en Windows. */
function comandoVisible(c: unknown): string | null {
  if (typeof c !== 'string') return null
  const m = /-Command\s+(['"])([\s\S]*)\1\s*$/.exec(c)
  return corto((m?.[2] ?? c).trim())
}

/** Una herramienta que usó Codex, como las de Claude: «Ejecutó» `pnpm test` (sdk.ts › herramienta). */
export function herramientasDe(item: Json, carpeta: string): MensajeMotor[] {
  const ruta = (r: string) => {
    if (!isAbsolute(r)) return r.replaceAll('\\', '/')
    const rel = relative(carpeta, r)
    return (rel.startsWith('..') ? r : rel).replaceAll('\\', '/')
  }
  switch (item?.type) {
    case 'commandExecution':
      return [
        {
          tipo: 'herramienta',
          accion: 'Ejecutó',
          objeto: comandoVisible(item.command),
          ahora: ahoraDeComando(typeof item.command === 'string' ? item.command : null),
        },
      ]
    case 'fileChange':
      return ((item.changes ?? []) as Json[]).map((c) => ({
        tipo: 'herramienta' as const,
        accion:
          c.kind?.type === 'add' || c.kind === 'add'
            ? 'Escribió'
            : c.kind?.type === 'delete'
              ? 'Borró'
              : 'Editó',
        objeto: ruta(String(c.path)),
        ahora: ahoraDeArchivo(String(c.path)),
      }))
    case 'mcpToolCall':
      return [
        {
          tipo: 'herramienta',
          accion: 'Usó',
          objeto: `${item.server} · ${item.tool}`,
          ...(item.server === CONECTOR_IRIDIUM
            ? pasoDeEnlaces(String(item.tool), (item.arguments ?? {}) as Record<string, unknown>)
            : null),
          ahora:
            item.server === CONECTOR_PC || codexUsaLaPc(`mcp__${item.server}__${item.tool}`, item.arguments)
              ? 'Usando la PC'
              : item.server === CONECTOR_IRIDIUM
                ? ahoraDeIridium(String(item.tool))
                : 'Usando una herramienta',
        },
      ]
    case 'webSearch':
      return [
        {
          tipo: 'herramienta',
          accion: 'Buscó en la web',
          objeto: item.query ? corto(String(item.query)) : null,
          ahora: 'Buscando en la web',
        },
      ]
    case 'imageView':
      return [
        {
          tipo: 'herramienta',
          accion: 'Miró',
          objeto: item.path ? ruta(String(item.path)) : null,
          ahora: 'Leyendo',
        },
      ]
    default:
      return []
  }
}

/** El texto del usuario de un mensaje guardado (sin las fotos). */
function textoDe(contenido: Json[]): string {
  return (contenido ?? [])
    .filter((c) => c?.type === 'text')
    .map((c) => c.text)
    .join('\n')
}

/** Las fotos de un mensaje guardado: las que fueron como `data:` (las manda Iridium así). */
function fotosDe(contenido: Json[]): FotoMotor[] {
  const fotos: FotoMotor[] = []
  for (const c of contenido ?? []) {
    const m =
      c?.type === 'image' && typeof c.url === 'string'
        ? /^data:(image\/[a-z]+);base64,(.*)$/.exec(c.url)
        : null
    if (m) fotos.push({ medio: m[1] as FotoMotor['medio'], datos: m[2] as string })
  }
  return fotos
}

/** Una conversación guardada en los mensajes de Iridium (`mensajes`). */
export function mensajesDeHilo(hilo: Json, carpeta: string): MensajeMotor[] {
  const salida: MensajeMotor[] = []
  for (const turno of (hilo?.turns ?? []) as Json[]) {
    const cuando = typeof turno.startedAt === 'number' ? turno.startedAt * 1000 : null
    const items = (turno.items ?? []) as Json[]
    const ultimaIa = items.map((i) => i?.type).lastIndexOf('agentMessage')
    items.forEach((item, i) => {
      if (item?.type === 'userMessage') {
        const fotos = fotosDe(item.content)
        salida.push({
          tipo: 'usuario',
          texto: textoDe(item.content),
          cuando,
          ...(fotos.length ? { fotos } : {}),
        })
      } else if (item?.type === 'agentMessage') {
        const final = item.phase ? item.phase === 'final_answer' : i === ultimaIa
        salida.push({ tipo: 'ia', texto: String(item.text ?? ''), cuando, ...(final ? { final } : {}) })
      } else salida.push(...herramientasDe(item, carpeta))
    })
    if (turno.status === 'interrupted') salida.push({ tipo: 'detenida' })
  }
  return salida
}

/** El contexto de la conversación con los tokens del último pedido (`thread/tokenUsage/updated`). */
function contextoDe(uso: Json): ContextoConversacion | null {
  const maximo = uso?.modelContextWindow
  const ultimo = uso?.last
  if (typeof maximo !== 'number' || maximo <= 0 || !ultimo) return null
  const usados = Number(ultimo.inputTokens ?? 0) + Number(ultimo.outputTokens ?? 0)
  return {
    porcentaje: Math.min(100, Math.round((usados / maximo) * 100)),
    usados,
    maximo,
    categorias: null,
    cacheMs: null,
    ultimoPedido: Date.now(),
  }
}

/** Las dos formas de escribir la carpeta (la letra del disco cambia según quién la guardó). */
function formasDe(carpeta: string): string[] {
  const otra = carpeta.replace(/^([a-zA-Z]):/, (_, l: string) =>
    l === l.toUpperCase() ? `${l.toLowerCase()}:` : `${l.toUpperCase()}:`,
  )
  return otra === carpeta ? [carpeta] : [carpeta, otra]
}

export function crearMotorCodex(opciones: OpcionesCodex = {}): MotorCodex {
  const esperaMs = opciones.esperaMs ?? 60_000
  const raices = (opciones.plugins ?? []).map((p) => join(p, 'skills'))
  let conexion: Conexion | null = null
  /**
   * Las conexiones de los proyectos con skills propias (`.claude/skills`): las raíces de skills valen para toda una
   * conexión, así que cada uno va en la suya y sus skills no aparecen en otro proyecto (T-176).
   */
  const deProyectos = new Map<string, Conexion>()
  /** Las huellas de confianza del hook del turno de la PC que ya aprendió cada conexión (T-234). */
  const confianzas = new WeakMap<Conexion, Map<string, Json>>()
  const confianzasDe = (c: Conexion): Map<string, Json> => {
    const ya = confianzas.get(c)
    if (ya) return ya
    const m = new Map<string, Json>()
    confianzas.set(c, m)
    return m
  }
  /**
   * La consola general de Codex (`node_repl`) como la tiene escrita el usuario, leída una vez por conexión
   * (`config/read`); null si no tiene o no se pudo leer (T-264).
   */
  const generales = new WeakMap<Conexion, Promise<Json | null>>()
  const consolaGeneral = (c: Conexion, cwd: string): Promise<Json | null> => {
    let p = generales.get(c)
    if (!p) {
      p = c
        .pedir('config/read', { includeLayers: false, cwd })
        .then((r: Json) => r?.config?.mcp_servers?.node_repl ?? null)
        .catch(() => null)
      generales.set(c, p)
    }
    return p
  }
  /** Las consolas de esta conversación al día con la app de escritorio de Codex (T-264); null si no hay que cambiar. */
  const consolasPara = async (c: Conexion, cwd: string, pc: boolean): Promise<Json | null> => {
    if (!opciones.codexEscritorio) return null
    const escritorio = await opciones.codexEscritorio().catch(() => null)
    if (!escritorio) return null
    return consolasDeSesion(await consolaGeneral(c, cwd), escritorio, pc)
  }
  /** El modelo de Codex que se usa si no se eligió uno: el predeterminado de la cuenta (D-242). */
  let predeterminado: string | null = null
  /** Los modelos que ofrece la cuenta (sin el prefijo), si ya se leyeron: uno que ya no está no se pide (OA-I4). */
  let conocidos: Set<string> | null = null

  const abrirTransporte = (): TransporteCodex => {
    if (opciones.transporte) return opciones.transporte()
    const exe = rutaCodex()
    if (!exe) throw new Error('No encuentro el Codex que trae Iridium')
    return transporteProceso(exe)
  }

  /**
   * Antes del primer Codex, se lo lanza una vez desde un hilo aparte (T-187): recién instalado, Windows tarda en
   * dejarlo correr y, lanzado desde acá, Iridium quedaba trabado mientras tanto.
   */
  const calentado = async (): Promise<void> => {
    if (opciones.transporte) return
    const exe = rutaCodex()
    if (exe) await calentar(exe)
  }

  const conectar = async (): Promise<Conexion> => {
    await calentado()
    if (!conexion || conexion.cerrada) {
      const c = new Conexion(abrirTransporte(), esperaMs, raices)
      conexion = c
      c.alTerminar(() => {
        if (conexion === c) conexion = null
      })
    }
    const c = conexion
    await c.lista
    return c
  }

  /** La conexión de una conversación, con las skills de Iridium, las propias del usuario y las del proyecto. */
  const conectarSesion = async (carpeta: string): Promise<Conexion> => {
    const [propias, delProyecto] = await Promise.all([
      (opciones.skillsPropias?.() ?? Promise.resolve([])).catch(() => [] as string[]),
      (opciones.skillsDelProyecto?.(carpeta) ?? Promise.resolve(null)).catch(() => null),
    ])
    const todas = [...new Set([...raices, ...propias, ...(delProyecto ? [delProyecto] : [])])]
    let c: Conexion
    if (!delProyecto) c = await conectar()
    else {
      await calentado()
      const clave = carpeta.toLowerCase()
      const vieja = deProyectos.get(clave)
      if (vieja && !vieja.cerrada) c = vieja
      else {
        c = new Conexion(abrirTransporte(), esperaMs, todas)
        const esta = c
        deProyectos.set(clave, esta)
        esta.alTerminar(() => {
          if (deProyectos.get(clave) === esta) deProyectos.delete(clave)
        })
      }
      await c.lista
    }
    await c.ponerRaices(todas)
    return c
  }

  const abrir = async (url: string) => {
    if (!/^https?:\/\//.test(url)) throw new Error('Codex no dio una dirección para iniciar sesión')
    if (!opciones.abrirEnNavegador) throw new Error('No hay cómo abrir el navegador')
    await opciones.abrirEnNavegador(url)
  }

  /** Abre el navegador y espera el aviso de que el usuario terminó (o el tiempo); null si no llegó. */
  const esperarAviso = (
    c: Conexion,
    metodo: string,
    esEste: (p: Json) => boolean,
    empezar: () => Promise<void>,
  ): Promise<Json | null> =>
    new Promise((listo, mal) => {
      const soltar = () => {
        clearTimeout(reloj)
        dejar()
        dejarCaida()
      }
      const reloj = setTimeout(
        () => {
          soltar()
          listo(null)
        },
        opciones.esperaSesionMs ?? 10 * 60_000,
      )
      const dejar = c.escuchar((m, p) => {
        if (m !== metodo || !esEste(p)) return
        soltar()
        listo(p)
      })
      const dejarCaida = c.alTerminar(() => {
        soltar()
        listo(null)
      })
      empezar().catch((e) => {
        soltar()
        mal(e)
      })
    })

  const elegirModelo = (ajuste: AjusteIa): { modelo: string | null; esfuerzo: Esfuerzo | null } => {
    const propio = ajuste.modelo?.startsWith(PREFIJO_CODEX) ? sinPrefijo(ajuste.modelo) : null
    // Un modelo que Codex ya no ofrece (el de una conversación vieja): Codex lo aceptaría y fallaría el turno.
    if (propio && (!conocidos || conocidos.has(propio) || !predeterminado))
      return { modelo: propio, esfuerzo: ajuste.esfuerzo }
    // Un modelo de Claude con una conversación de Codex: el de la cuenta, con el menor esfuerzo (D-242).
    return { modelo: predeterminado, esfuerzo: 'low' }
  }

  /** Cuándo se libera el uso de la cuenta (ms), sin gastar; null si no se sabe. */
  const liberaDe = async (c: Conexion | null): Promise<number | null> => {
    if (!c || c.cerrada) return null
    const r = await c.pedir('account/rateLimits/read', {}).catch(() => null)
    return usoDe(r)?.libera ?? null
  }

  /** Por qué no arrancó un turno: la conversación que ya no está, la cuenta sin sesión o cualquier otra cosa. */
  const fallaAlEmpezar = async (motivo: string, c: Conexion | null): Promise<FallaMotor> => {
    if (esConversacionPerdida(motivo)) return { tipo: 'perdida' }
    if (!c || c.cerrada) return { tipo: 'falla' }
    const r = await c.pedir('account/read', {}).catch(() => undefined)
    return r && r.account?.type !== 'chatgpt' ? { tipo: 'sin-sesion' } : { tipo: 'falla' }
  }

  const motor: MotorCodex = {
    async cuenta() {
      const c = await conectar()
      const cuenta = await c.pedir('account/read', {})
      if (cuenta?.account?.type !== 'chatgpt') return null
      const [modelos, uso] = await Promise.all([
        c.pedir('model/list', {}).catch(() => null),
        c.pedir('account/rateLimits/read', {}).catch(() => null),
      ])
      const visibles = ((modelos?.data ?? []) as Json[]).filter((m) => !m.hidden)
      predeterminado = (visibles.find((m) => m.isDefault) ?? visibles[0])?.id ?? predeterminado
      if (visibles.length) conocidos = new Set(visibles.map((m) => String(m.id)))
      return {
        plan: cuenta.account.planType ?? null,
        uso: usoDe(uso),
        ...(ventanasDe(uso).length ? { ventanas: ventanasDe(uso) } : {}),
        modelos: visibles.map(modeloDeCodex),
      }
    },

    abrir(o, alEvento) {
      let hilo: string | null = o.conversacion ? sinPrefijo(o.conversacion) : null
      let turno: string | null = null
      let ajuste = o.ajuste
      let cerrada = false
      let ocupada = false
      /** La conexión de esta conversación (la general o la de su proyecto), desde que empezó. */
      let mia: Conexion | null = null
      /** Detener llegó mientras arrancaba: se frena apenas haya turno (o antes de empezarlo). */
      let frenar = false
      let contexto: ContextoConversacion | null = null
      const enCola: { texto: string; fotos: FotoMotor[] }[] = []
      let soltar: (() => void)[] = []
      const iridium = opciones.iridium?.(o.carpeta) ?? null
      const base0 = configDeSesion(o, iridium)
      // El turno de la PC (T-234): solo con la PC prendida y el conector de Iridium, que es quien lo da.
      const config: Json | null =
        o.pcPrendida && iridium && opciones.turnoPc
          ? { ...(base0 ?? {}), hooks: hooksTurnoPc(iridium, opciones.curl) }
          : base0
      /** Suelta la PC si esta conversación la tenía o la esperaba (la que sigue en la fila, sigue sola). */
      const soltarPc = () => {
        if (hilo && opciones.turnoPc) opciones.turnoPc.soltar(sesionPcCodex(hilo))
      }

      const cerrar = () => {
        if (cerrada) return
        cerrada = true
        for (const s of soltar) s()
        soltar = []
        alEvento({ tipo: 'cerrada' })
      }
      const terminar = (
        resultado: 'ok' | 'detenida' | 'error',
        motivo: string | null,
        falla?: FallaMotor,
      ) => {
        turno = null
        ocupada = false
        soltarPc()
        if (contexto) alEvento({ tipo: 'contexto', contexto })
        alEvento({ tipo: 'turno', resultado, motivo, sigue: false, ...(falla ? { falla } : {}) })
        cerrar()
      }

      const entrada = (texto: string, fotos: FotoMotor[]) => [
        ...fotos.map((f) => ({ type: 'image', url: `data:${f.medio};base64,${f.datos}` })),
        { type: 'text', text: texto, text_elements: [] },
      ]

      const alAviso = (metodo: string, p: Json) => {
        if (!hilo || p.threadId !== hilo) return
        if (metodo === 'item/completed') {
          const item = p.item
          if (item?.type === 'agentMessage') {
            const final = item.phase === 'final_answer'
            alEvento({
              tipo: 'mensaje',
              mensaje: {
                tipo: 'ia',
                texto: String(item.text ?? ''),
                cuando: Date.now(),
                ...(final ? { final } : {}),
              },
            })
          } else for (const m of herramientasDe(item, o.carpeta)) alEvento({ tipo: 'mensaje', mensaje: m })
        } else if (metodo === 'thread/tokenUsage/updated') {
          const nuevo = contextoDe(p.tokenUsage)
          // En vivo (T-270): Codex lo avisa con cada pedido al modelo; el último se manda otra vez al terminar.
          if (nuevo && nuevo.usados !== contexto?.usados)
            alEvento({ tipo: 'contexto', contexto: nuevo, enVivo: true })
          contexto = nuevo ?? contexto
        } else if (metodo === 'turn/completed') {
          const t = p.turn ?? {}
          if (t.status === 'interrupted') terminar('detenida', null)
          else if (t.status === 'failed') {
            const falla = fallaDe(t.error)
            const motivo = t.error?.message ?? 'Codex falló'
            if (falla.tipo !== 'uso-agotado') terminar('error', motivo, falla)
            // Cuándo se libera lo dice el uso de la cuenta, no el error (OA-I4).
            else
              void liberaDe(mia).then((libera) => {
                if (!cerrada) terminar('error', motivo, { tipo: 'uso-agotado', libera })
              })
          } else terminar('ok', null)
        }
      }

      const empezar = async (texto: string, fotos: FotoMotor[]) => {
        ocupada = true
        try {
          const c = await conectarSesion(o.carpeta)
          mia = c
          if (cerrada) return
          soltar.push(c.escuchar(alAviso))
          soltar.push(
            c.alTerminar((motivo) => {
              if (!cerrada) terminar('error', motivo, { tipo: 'falla' })
            }),
          )
          if (!predeterminado) await motor.cuenta().catch(() => null)
          const { modelo, esfuerzo } = elegirModelo(ajuste)
          const globales = await (opciones.instruccionesUsuario?.() ?? Promise.resolve(null)).catch(
            () => null,
          )
          const confianza = await conConfianza(c, o.carpeta, config, confianzasDe(c))
          const consolas = await consolasPara(c, o.carpeta, o.pcPrendida === true)
          const conf = consolas
            ? { ...(confianza ?? {}), mcp_servers: { ...(confianza?.mcp_servers ?? {}), ...consolas } }
            : confianza
          if (cerrada) return
          const base = {
            cwd: o.carpeta,
            approvalPolicy: 'never',
            sandbox: 'danger-full-access',
            developerInstructions: instruccionDeCodex(o.instruccion, globales, o.pcPrendida === true),
            ...(modelo ? { model: modelo } : {}),
            ...(conf ? { config: conf } : {}),
          }
          const r = hilo
            ? await c.pedir('thread/resume', { threadId: hilo, ...base })
            : await c.pedir('thread/start', base)
          hilo = String(r.thread.id)
          alEvento({ tipo: 'conversacion', id: `${PREFIJO_CODEX}${hilo}` })
          if (frenar) return terminar('detenida', null)
          const t = await c.pedir('turn/start', {
            threadId: hilo,
            input: entrada(texto, fotos),
            ...(modelo ? { model: modelo } : {}),
            ...(esfuerzo ? { effort: esfuerzo } : {}),
          })
          turno = String(t.turn.id)
          if (frenar) {
            await c.pedir('turn/interrupt', { threadId: hilo, turnId: turno }).catch(() => null)
            return
          }
          // Lo que llegó mientras arrancaba se suma al turno.
          for (const m of enCola.splice(0))
            await c.pedir('turn/steer', {
              threadId: hilo,
              input: entrada(m.texto, m.fotos),
              expectedTurnId: turno,
            })
        } catch (e) {
          if (cerrada) return
          const motivo = e instanceof Error ? e.message : String(e)
          const falla = await fallaAlEmpezar(motivo, mia)
          if (!cerrada) terminar('error', motivo, falla)
        }
      }

      return {
        enviar(texto, fotos = []) {
          if (cerrada) return false
          if (!ocupada) {
            void empezar(texto, fotos)
          } else if (turno && hilo && mia) {
            void mia
              .pedir('turn/steer', { threadId: hilo, input: entrada(texto, fotos), expectedTurnId: turno })
              .catch(() => null)
          } else enCola.push({ texto, fotos })
          return true
        },
        ajustar(nuevo) {
          ajuste = nuevo
        },
        ponerTono() {
          // Codex no tiene estilos de respuesta (research/codex-app-server.md).
        },
        async detener() {
          // Si esperaba la PC, deja la fila; si la tenía, la suelta.
          soltarPc()
          if (turno && hilo && mia) {
            await mia.pedir('turn/interrupt', { threadId: hilo, turnId: turno }).catch(() => null)
          } else if (ocupada) frenar = true
          else cerrar()
        },
        cerrar,
      }
    },

    async conversaciones(carpeta) {
      const c = await conectar()
      const r = await c.pedir('thread/list', { cwd: formasDe(carpeta), limit: 50, archived: false })
      return ((r?.data ?? []) as Json[])
        .filter((t) => !t.parentThreadId && !t.ephemeral)
        .map((t) => ({
          id: `${PREFIJO_CODEX}${t.id}`,
          modificada: Number(t.updatedAt ?? t.createdAt ?? 0) * 1000,
          titulo: tituloSinLoDeIridium(t.name || t.preview)?.slice(0, 120) ?? null,
        }))
    },

    async capacidades() {
      const c = await conectar()
      const lista: ConectorSesion[] = []
      let cursor: string | null = null
      do {
        const r = await c.pedir('mcpServerStatus/list', { detail: 'toolsAndAuthOnly', cursor })
        for (const s of (r?.data ?? []) as Json[]) {
          const x = conectorDeCodex(s)
          if (x) lista.push(x)
        }
        cursor = typeof r?.nextCursor === 'string' ? r.nextCursor : null
      } while (cursor)
      return lista
    },

    async conectar(nombre) {
      const c = await conectar()
      const r = await c.pedir('mcpServer/oauth/login', { name: sinPrefijo(nombre) })
      const id = r?.loginId ?? null
      await esperarAviso(
        c,
        'mcpServer/oauthLogin/completed',
        (p) => (id ? p.loginId === id : p.name === sinPrefijo(nombre)),
        () => abrir(String(r.authorizationUrl)),
      )
    },

    async iniciarSesion() {
      const c = await conectar()
      const r = await c.pedir('account/login/start', { type: 'chatgpt' })
      const fin = await esperarAviso(
        c,
        'account/login/completed',
        (p) => !r?.loginId || p.loginId === r.loginId,
        () => abrir(String(r.authUrl)),
      )
      if (!fin?.success && r?.loginId)
        await c.pedir('account/login/cancel', { loginId: r.loginId }).catch(() => null)
      return Boolean(fin?.success)
    },

    async mensajes(carpeta, id) {
      const c = await conectar()
      const r = await c.pedir('thread/read', { threadId: sinPrefijo(id), includeTurns: true })
      return mensajesDeHilo(r?.thread, carpeta)
    },

    cerrar() {
      conexion?.cerrar()
      conexion = null
      for (const c of deProyectos.values()) c.cerrar()
      deProyectos.clear()
    },
  }
  return motor
}
