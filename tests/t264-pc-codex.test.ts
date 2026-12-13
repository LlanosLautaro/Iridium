// T-264 (frente OpenAI, S-15): la consola de la PC de Codex arranca desde Iridium. La configuración que deja la app de
// escritorio de Codex nombra la carpeta de la versión instalada al escribirla; cuando la app se pone al día y no se abre,
// esa carpeta ya no está. Iridium pone la consola al día en cada conversación con la carpeta de hoy y, con «Usar la PC»,
// con su propio ayudante (sin la app de escritorio abierta).
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, rm, utimes, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { codexUsaLaPc } from '../src/compartido/turno-pc'
import {
  CONSOLA_EN_RECURSOS,
  consolaDelComplementoPc,
  recursosCodexEscritorio,
  versionDePaquete,
} from '../src/main/infra/codex-escritorio'
import {
  type CodexEscritorio,
  consolaAlDia,
  consolasDeSesion,
  crearMotorCodex,
  type TransporteCodex,
} from '../src/main/motor/codex'

// biome-ignore lint/suspicious/noExplicitAny: el protocolo simulado es JSON suelto.
type Json = any

const VIEJA = 'C:\\Program Files\\WindowsApps\\OpenAI.Codex_26.1123.13983.0_x64__abc\\app\\resources'
const HOY = 'C:\\Program Files\\WindowsApps\\OpenAI.Codex_26.1209.4107.0_x64__abc\\app\\resources'

const general = (): Json => ({
  command: `${VIEJA}\\cua_node\\bin\\node_repl.exe`,
  args: [],
  // Así la devuelve Codex al leer su configuración (`config/read`), y no la acepta de vuelta.
  tool_timeout_sec: null,
  env: {
    NODE_REPL_NODE_PATH: `${VIEJA}\\cua_node\\bin\\node.exe`,
    NODE_REPL_TRUSTED_CODE_PATHS: `C:\\Users\\Alfa\\.codex;${VIEJA}\\cua_node\\bin\\node_modules`,
    SKY_CUA_NATIVE_PIPE: '1',
    SKY_CUA_NATIVE_PIPE_DIRECTORY: '\\\\.\\pipe\\codex-computer-use-1',
    CODEX_HOME: 'C:\\Users\\Alfa\\.codex',
  },
})
const cua = (): Json => ({ ...general(), args: ['--require-browser-access'], enabled: true })
const ESCRITORIO: CodexEscritorio = { recursos: HOY, cua: cua() }

describe('la consola de la PC de Codex, al día', () => {
  it('cambia la carpeta de la versión vieja por la de hoy en el programa y en cada variable', () => {
    const d = consolaAlDia(general(), HOY, false)
    expect(d.command).toBe(`${HOY}\\cua_node\\bin\\node_repl.exe`)
    expect(d.env.NODE_REPL_NODE_PATH).toBe(`${HOY}\\cua_node\\bin\\node.exe`)
    // Lo que no es de la app de Codex queda como estaba.
    expect(d.env.NODE_REPL_TRUSTED_CODE_PATHS).toBe(
      `C:\\Users\\Alfa\\.codex;${HOY}\\cua_node\\bin\\node_modules`,
    )
    expect(d.env.CODEX_HOME).toBe('C:\\Users\\Alfa\\.codex')
    expect(JSON.stringify(d)).not.toContain('26.1123')
    // Sin los campos vacíos, que Codex no acepta de vuelta.
    expect('tool_timeout_sec' in d).toBe(false)
  })

  it('con la PC, usa su propio ayudante y no el que abre la app de escritorio', () => {
    const d = consolaAlDia(general(), HOY, true)
    expect(d.env.SKY_CUA_NATIVE_PIPE).toBe('0')
    expect(d.env.SKY_CUA_NATIVE_PIPE_DIRECTORY).toBeUndefined()
    // Sin la PC, ni el propio ni el de la app de escritorio (aunque esté abierta): solo el navegador.
    const sin = consolaAlDia(general(), HOY, false)
    expect(sin.env.SKY_CUA_NATIVE_PIPE).toBe('1')
    expect(sin.env.SKY_CUA_NATIVE_PIPE_DIRECTORY).toBeUndefined()
  })

  it('con «Usar la PC», las dos consolas; sin ella, solo la general (la del navegador)', () => {
    const con = consolasDeSesion(general(), ESCRITORIO, true)
    expect(Object.keys(con)).toEqual(['node_repl', 'cua_repl'])
    expect(con.cua_repl.args).toEqual(['--require-browser-access'])
    expect(con.cua_repl.command).toContain('26.1209')
    const sin = consolasDeSesion(general(), ESCRITORIO, false)
    expect(Object.keys(sin)).toEqual(['node_repl'])
  })

  it('sin la app de escritorio, o sin consolas escritas, no cambia nada', () => {
    expect(consolasDeSesion(general(), null, true)).toBeNull()
    expect(consolasDeSesion(null, { recursos: HOY, cua: null }, true)).toBeNull()
    expect(Object.keys(consolasDeSesion(null, ESCRITORIO, true))).toEqual(['cua_repl'])
  })

  it('la consola del complemento de la PC siempre es usar la PC (su librería es `cua`, no `sky`)', () => {
    expect(codexUsaLaPc('mcp__cua_repl__js', { code: 'await cua.getState();' })).toBe(true)
    expect(codexUsaLaPc('mcp__cua_repl__js_reset', {})).toBe(false)
    expect(codexUsaLaPc('mcp__node_repl__js', { code: 'await browser.tabs.list()' })).toBe(false)
  })
})

describe('dónde está la app de escritorio de Codex', () => {
  it('lee la versión del nombre del paquete y no confunde el de sus complementos', () => {
    expect(versionDePaquete('HKEY…\\Packages\\OpenAI.Codex_26.1209.4107.0_x64__2p2')).toEqual([
      26, 1209, 4107, 0,
    ])
    expect(
      versionDePaquete('HKEY…\\Packages\\OpenAI.CodexPrimaryRuntime.v26_26.1203.760.0_x64__3k'),
    ).toBeNull()
  })

  let carpeta = ''
  afterEach(async () => {
    if (carpeta) await rm(carpeta, { recursive: true, force: true })
    carpeta = ''
  })

  it('toma la consola del complemento de la versión más nueva de la caché de Codex', async () => {
    carpeta = await mkdtemp(join(tmpdir(), 'iridium-t264-'))
    const base = join(carpeta, 'plugins', 'cache', 'openai-bundled', 'unified-computer-use')
    for (const [v, cuando] of [
      ['1.0', 1_000],
      ['2.0', 2_000],
    ] as const) {
      await mkdir(join(base, v), { recursive: true })
      const archivo = join(base, v, '.mcp.json')
      await writeFile(archivo, JSON.stringify({ mcpServers: { cua_repl: { command: `consola-${v}` } } }))
      await utimes(archivo, cuando, cuando)
    }
    expect(await consolaDelComplementoPc(carpeta)).toEqual({ command: 'consola-2.0' })
    expect(await consolaDelComplementoPc(join(carpeta, 'no-esta'))).toBeNull()
  })

  // En una PC con la app de escritorio de Codex: la encuentra con su consola de la PC.
  it.runIf(process.platform === 'win32')(
    'en esta PC, la carpeta que da tiene la consola de la PC',
    async () => {
      const recursos = await recursosCodexEscritorio()
      if (recursos) expect(existsSync(join(recursos, ...CONSOLA_EN_RECURSOS))).toBe(true)
    },
  )
})

describe('la conversación de Codex lleva sus consolas al día', () => {
  function servidor() {
    const pedidos: { method: string; params: Json }[] = []
    let escuchar: (l: string) => void = () => {}
    let alCerrar: (m: string) => void = () => {}
    const mandar = (m: Json) => setTimeout(() => escuchar(JSON.stringify(m)), 1)
    const transporte: TransporteCodex = {
      escribir(linea) {
        const m = JSON.parse(linea)
        if (m.id === undefined) return
        pedidos.push({ method: m.method, params: m.params })
        const r = (result: Json) => mandar({ id: m.id, result })
        if (m.method === 'account/read') return r({ account: { type: 'chatgpt', planType: 'plus' } })
        if (m.method === 'config/read') return r({ config: { mcp_servers: { node_repl: general() } } })
        if (m.method === 'thread/start') return r({ thread: { id: 'h1' } })
        if (m.method === 'turn/start') {
          r({ turn: { id: 't1' } })
          setTimeout(
            () =>
              mandar({
                method: 'turn/completed',
                params: { threadId: 'h1', turn: { id: 't1', status: 'completed' } },
              }),
            5,
          )
          return
        }
        return r({})
      },
      alLinea: (f) => {
        escuchar = f
      },
      alCerrar: (f) => {
        alCerrar = f
      },
      cerrar: () => alCerrar('cerrado'),
    }
    return { transporte, pedidos }
  }

  const conversar = async (pcPrendida: boolean, escritorio: CodexEscritorio | null) => {
    const s = servidor()
    const motor = crearMotorCodex({ transporte: () => s.transporte, codexEscritorio: async () => escritorio })
    let listo: () => void = () => {}
    const cerrada = new Promise<void>((r) => (listo = r))
    const sesion = motor.abrir(
      {
        carpeta: 'C:\\Proyectos\\Alfa',
        conversacion: null,
        instruccion: 'Trabajás desde Iridium.',
        ajuste: { modelo: 'codex:gpt-mini', esfuerzo: 'low' },
        tono: null,
        navegador: true,
        pcPrendida,
      },
      (e) => {
        if (e.tipo === 'cerrada') listo()
      },
    )
    sesion.enviar('Mirá la pantalla')
    await cerrada
    motor.cerrar()
    return s.pedidos.find((p) => p.method === 'thread/start')?.params
  }

  it('con «Usar la PC», las dos consolas con la carpeta de hoy y su ayudante', async () => {
    const inicio = await conversar(true, ESCRITORIO)
    const servidores = inicio.config.mcp_servers
    expect(servidores.node_repl.command).toBe(`${HOY}\\cua_node\\bin\\node_repl.exe`)
    expect(servidores.cua_repl.env.SKY_CUA_NATIVE_PIPE).toBe('0')
  })

  it('sin la PC, el complemento de la PC sigue apagado y la general va al día', async () => {
    const inicio = await conversar(false, ESCRITORIO)
    expect(inicio.config.plugins['unified-computer-use@openai-bundled']).toEqual({ enabled: false })
    expect(inicio.config.mcp_servers.cua_repl).toBeUndefined()
    expect(inicio.config.mcp_servers.node_repl.command).toContain('26.1209')
  })

  it('sin la app de escritorio de Codex, la conversación va como antes', async () => {
    const inicio = await conversar(true, null)
    expect(inicio.config?.mcp_servers).toBeUndefined()
  })
})
