// La frontera con Codex (frente OpenAI, T-175, D-240): habla con `codex app-server` por JSON-RPC, una línea por
// mensaje, como la app de Codex y su extensión de VS Code (S-10, research/codex-app-server.md). Nada fuera de
// `motor/` conoce este protocolo. Las conversaciones y los modelos de Codex llevan el prefijo `codex:` en su id: así
// el repartidor (repartidor.ts) sabe a quién mandar cada cosa.

import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'
import { dirname, isAbsolute, join, relative } from 'node:path'
import { createInterface } from 'node:readline'
import {
  type AjusteIa,
  type ContextoConversacion,
  type CuentaCodexVista,
  ESFUERZOS,
  type Esfuerzo,
  type ModeloIa,
  PREFIJO_CODEX,
} from '../../compartido/puente'
import type {
  ConversacionGuardada,
  EventoMotor,
  FallaMotor,
  FotoMotor,
  MensajeMotor,
  OpcionesSesion,
  SesionMotor,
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
  cerrar(): void
}

export interface OpcionesCodex {
  /** Abre el transporte; sin él, `codex.exe app-server` del paquete `@openai/codex`. */
  transporte?: () => TransporteCodex
  /** Las carpetas de los complementos de Iridium (D-086): sus `skills/` se le ofrecen a Codex (S-10). */
  plugins?: string[]
  /** Cuánto se espera una respuesta antes de darla por perdida (ms). */
  esperaMs?: number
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
      if (raicesSkills.length > 0) {
        await this.pedir('skills/extraRoots/set', { extraRoots: raicesSkills }).catch(() => null)
      }
    })()
    this.lista.catch(() => {})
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

/** El uso de la cuenta (`rateLimits`): la ventana principal de Codex. */
function usoDe(r: Json): CuentaCodexVista['uso'] {
  const p = r?.rateLimits?.primary
  if (!p || typeof p.usedPercent !== 'number') return null
  return {
    usado: p.usedPercent,
    libera: typeof p.resetsAt === 'number' ? p.resetsAt * 1000 : null,
    agotada: p.usedPercent >= 100 || Boolean(r.rateLimits.rateLimitReachedType),
  }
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
  return { tipo: 'falla' }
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
      return [{ tipo: 'herramienta', accion: 'Ejecutó', objeto: comandoVisible(item.command) }]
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
      }))
    case 'mcpToolCall':
      return [{ tipo: 'herramienta', accion: 'Usó', objeto: `${item.server} · ${item.tool}` }]
    case 'webSearch':
      return [
        {
          tipo: 'herramienta',
          accion: 'Buscó en la web',
          objeto: item.query ? corto(String(item.query)) : null,
        },
      ]
    case 'imageView':
      return [{ tipo: 'herramienta', accion: 'Miró', objeto: item.path ? ruta(String(item.path)) : null }]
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
  /** El modelo de Codex que se usa si no se eligió uno: el predeterminado de la cuenta (D-242). */
  let predeterminado: string | null = null

  const abrirTransporte = (): TransporteCodex => {
    if (opciones.transporte) return opciones.transporte()
    const exe = rutaCodex()
    if (!exe) throw new Error('No encuentro el Codex que trae Iridium')
    return transporteProceso(exe)
  }

  const conectar = async (): Promise<Conexion> => {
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

  const elegirModelo = (ajuste: AjusteIa): { modelo: string | null; esfuerzo: Esfuerzo | null } => {
    const propio = ajuste.modelo?.startsWith(PREFIJO_CODEX) ? sinPrefijo(ajuste.modelo) : null
    if (propio) return { modelo: propio, esfuerzo: ajuste.esfuerzo }
    // Un modelo de Claude con una conversación de Codex: el de la cuenta, con el menor esfuerzo (D-242).
    return { modelo: predeterminado, esfuerzo: 'low' }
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
      return {
        plan: cuenta.account.planType ?? null,
        uso: usoDe(uso),
        modelos: visibles.map(modeloDeCodex),
      }
    },

    abrir(o, alEvento) {
      let hilo: string | null = o.conversacion ? sinPrefijo(o.conversacion) : null
      let turno: string | null = null
      let ajuste = o.ajuste
      let cerrada = false
      let ocupada = false
      /** Detener llegó mientras arrancaba: se frena apenas haya turno (o antes de empezarlo). */
      let frenar = false
      let contexto: ContextoConversacion | null = null
      const enCola: { texto: string; fotos: FotoMotor[] }[] = []
      let soltar: (() => void)[] = []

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
          contexto = contextoDe(p.tokenUsage) ?? contexto
        } else if (metodo === 'turn/completed') {
          const t = p.turn ?? {}
          if (t.status === 'interrupted') terminar('detenida', null)
          else if (t.status === 'failed')
            terminar('error', t.error?.message ?? 'Codex falló', fallaDe(t.error))
          else terminar('ok', null)
        }
      }

      const empezar = async (texto: string, fotos: FotoMotor[]) => {
        ocupada = true
        try {
          const c = await conectar()
          if (cerrada) return
          soltar.push(c.escuchar(alAviso))
          soltar.push(
            c.alTerminar((motivo) => {
              if (!cerrada) terminar('error', motivo, { tipo: 'falla' })
            }),
          )
          if (!predeterminado) await motor.cuenta().catch(() => null)
          const { modelo, esfuerzo } = elegirModelo(ajuste)
          const base = {
            cwd: o.carpeta,
            approvalPolicy: 'never',
            sandbox: 'danger-full-access',
            developerInstructions: o.instruccion,
            ...(modelo ? { model: modelo } : {}),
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
          if (!cerrada) terminar('error', e instanceof Error ? e.message : String(e), { tipo: 'falla' })
        }
      }

      return {
        enviar(texto, fotos = []) {
          if (cerrada) return false
          if (!ocupada) {
            void empezar(texto, fotos)
          } else if (turno && hilo && conexion) {
            void conexion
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
          if (turno && hilo && conexion) {
            await conexion.pedir('turn/interrupt', { threadId: hilo, turnId: turno }).catch(() => null)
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
          titulo: (t.name || t.preview || '').trim().slice(0, 120) || null,
        }))
    },

    async mensajes(carpeta, id) {
      const c = await conectar()
      const r = await c.pedir('thread/read', { threadId: sinPrefijo(id), includeTurns: true })
      return mensajesDeHilo(r?.thread, carpeta)
    },

    cerrar() {
      conexion?.cerrar()
      conexion = null
    },
  }
  return motor
}
