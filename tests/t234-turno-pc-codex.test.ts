// T-234 (frente Paridad, D-279): el turno de la PC también con Codex. Codex usa la PC desde su consola de JavaScript
// con `sky`; un hook puesto solo en la conversación (y «de confianza», S-14) le pregunta a Iridium antes de cada uso y
// espera su turno. Contra el servidor del conector de verdad, el curl de Windows y un App Server simulado.
import { exec } from 'node:child_process'
import { existsSync } from 'node:fs'
import { afterEach, describe, expect, it } from 'vitest'
import { codexUsaLaPc, decisionTurnoPc, sesionPcCodex } from '../src/compartido/turno-pc'
import { atenderHookCodex, TurnoPc } from '../src/main/app/turno-pc'
import { RUTA_TURNO_PC, type ServidorMcp, servirMcp } from '../src/main/infra/mcp-iridium'
import {
  conConfianza,
  crearMotorCodex,
  herramientasDe,
  hooksTurnoPc,
  rutaCurl,
  type TransporteCodex,
} from '../src/main/motor/codex'

// biome-ignore lint/suspicious/noExplicitAny: el protocolo simulado es JSON suelto.
type Json = any

const ALFA = 'C:\\Proyectos\\Alfa'
const BETA = 'C:\\Proyectos\\Beta'
const SKY = { code: 'await sky.click({ x: 10, y: 20 })' }
const NAVEGADOR = { code: 'await browser.tabs.list()' }

const hook = (hilo: string, herramienta = 'mcp__node_repl__js', entrada: Json = SKY) =>
  JSON.stringify({
    session_id: hilo,
    hook_event_name: 'PreToolUse',
    tool_name: herramienta,
    tool_input: entrada,
  })

describe('qué es usar la PC en Codex', () => {
  it('la consola de JavaScript con `sky` es la PC; con el navegador u otra herramienta, no', () => {
    expect(codexUsaLaPc('mcp__node_repl__js', SKY)).toBe(true)
    expect(codexUsaLaPc('mcp__cua_repl__js', SKY)).toBe(true)
    expect(codexUsaLaPc('mcp__node_repl__js', NAVEGADOR)).toBe(false)
    expect(codexUsaLaPc('mcp__node_repl__js_reset', SKY)).toBe(false)
    expect(codexUsaLaPc('mcp__codebase_memory__list_projects', SKY)).toBe(false)
    expect(codexUsaLaPc(undefined, SKY)).toBe(false)
    // «skyline» no es `sky`.
    expect(codexUsaLaPc('mcp__node_repl__js', { code: 'const skyline = 1' })).toBe(false)
  })

  it('la línea en vivo de Codex dice «Usando la PC» solo cuando la usa', () => {
    const item = (args: Json) => ({ type: 'mcpToolCall', server: 'node_repl', tool: 'js', arguments: args })
    expect(herramientasDe(item(SKY), ALFA)[0]).toMatchObject({ ahora: 'Usando la PC' })
    expect(herramientasDe(item(NAVEGADOR), ALFA)[0]).toMatchObject({ ahora: 'Usando una herramienta' })
  })
})

describe('lo que contesta Iridium al hook de Codex', () => {
  it('sin la PC, sigue en el acto y no la pide', async () => {
    const t = new TurnoPc()
    expect(await atenderHookCodex(t, ALFA, hook('h1', 'mcp__node_repl__js', NAVEGADOR))).toBeNull()
    expect(await atenderHookCodex(t, ALFA, 'no es JSON')).toBeNull()
    expect(t.estado().tiene).toBeNull()
  })

  it('con la PC libre la tiene; si la tiene otra, espera y sigue cuando la suelta', async () => {
    const t = new TurnoPc()
    expect(await atenderHookCodex(t, ALFA, hook('h1'))).toBeNull()
    expect(t.estado().tiene?.carpeta).toBe(ALFA)
    let listo = false
    const segunda = atenderHookCodex(t, BETA, hook('h2')).then((r) => {
      listo = true
      return r
    })
    await new Promise((r) => setTimeout(r, 20))
    expect(listo).toBe(false)
    expect(t.estado().esperan.map((q) => q.carpeta)).toEqual([BETA])
    t.soltar(sesionPcCodex('h1'))
    expect(await segunda).toBeNull()
    expect(t.estado().tiene?.carpeta).toBe(BETA)
    t.soltar(sesionPcCodex('h2'))
  })

  it('si esperó de más, la herramienta no corre y la IA lee quién la tiene', async () => {
    const t = new TurnoPc({ esperaMaxMs: 30 })
    await t.pedir('claude-1', ALFA)
    const r = await atenderHookCodex(t, BETA, hook('h2'))
    expect(r?.hookSpecificOutput.permissionDecision).toBe('deny')
    expect(r?.hookSpecificOutput.permissionDecisionReason).toContain('(Alfa)')
    t.soltar('claude-1')
  })

  it('la negativa es la misma que lee Claude', () => {
    expect(decisionTurnoPc('tuya', null)).toBeNull()
    expect(decisionTurnoPc('cancelado', null)?.hookSpecificOutput.permissionDecisionReason).toBe(
      'La conversación se detuvo mientras esperaba la PC.',
    )
  })
})

describe('el hook, de punta a punta por el servidor del conector', () => {
  let servidor: ServidorMcp | null = null
  afterEach(async () => {
    await servidor?.cerrar()
    servidor = null
  })

  const abrir = async (t: TurnoPc) => {
    servidor = await servirMcp(
      () => {
        throw new Error('no se usa')
      },
      0,
      (carpeta, cuerpo, senal) => atenderHookCodex(t, carpeta, cuerpo, senal),
    )
    return servidor
  }

  const postear = (url: string, llave: string | null, cuerpo: string, senal?: AbortSignal) =>
    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(llave ? { Authorization: `Bearer ${llave}` } : {}) },
      body: cuerpo,
      ...(senal ? { signal: senal } : {}),
    })

  it('sin la llave del proyecto no atiende; con ella, 204 si sigue y la negativa si no', async () => {
    const t = new TurnoPc({ esperaMaxMs: 30 })
    const s = await abrir(t)
    const { url, llave } = s.conexion(BETA)
    const turno = url.replace(/\/mcp$/, RUTA_TURNO_PC)
    expect((await postear(turno, null, hook('h2'))).status).toBe(401)
    expect((await postear(turno, 'otra', hook('h2'))).status).toBe(401)
    expect((await postear(turno, llave, hook('h2'))).status).toBe(204)
    t.soltar(sesionPcCodex('h2'))
    await t.pedir('claude-1', ALFA)
    const negada = await postear(turno, llave, hook('h2'))
    expect(negada.status).toBe(200)
    expect((await negada.json()).hookSpecificOutput.permissionDecision).toBe('deny')
    t.soltar('claude-1')
  })

  it('si Codex corta el hook mientras espera (la detuviste), deja la fila', async () => {
    const t = new TurnoPc()
    const s = await abrir(t)
    const { url, llave } = s.conexion(BETA)
    await t.pedir('claude-1', ALFA)
    const corte = new AbortController()
    const pedido = postear(url.replace(/\/mcp$/, RUTA_TURNO_PC), llave, hook('h2'), corte.signal).catch(
      () => null,
    )
    await new Promise((r) => setTimeout(r, 50))
    expect(t.estado().esperan).toHaveLength(1)
    corte.abort()
    await pedido
    await new Promise((r) => setTimeout(r, 50))
    expect(t.estado().esperan).toHaveLength(0)
    t.soltar('claude-1')
  })

  it.runIf(existsSync(rutaCurl()))(
    'el comando del hook, con el curl de Windows y en PowerShell, como lo corre Codex: espera su turno',
    async () => {
      const t = new TurnoPc()
      const s = await abrir(t)
      const comando = hooksTurnoPc(s.conexion(BETA)).PreToolUse[0].hooks[0].command as string
      const correr = (entrada: string) =>
        new Promise<{ codigo: number; salida: string }>((listo) => {
          const p = exec(comando, { shell: 'powershell.exe', windowsHide: true }, (e, salida) =>
            listo({ codigo: e ? Number(e.code ?? 1) : 0, salida }),
          )
          p.stdin?.end(entrada)
        })
      // Libre: sale sin decir nada (Codex sigue).
      expect(await correr(hook('h2'))).toEqual({ codigo: 0, salida: '' })
      t.soltar(sesionPcCodex('h2'))
      // Ocupada: espera hasta que la otra la suelta.
      await t.pedir('claude-1', ALFA)
      let termino = false
      const esperando = correr(hook('h2')).then((r) => {
        termino = true
        return r
      })
      // PowerShell tarda en arrancar: hasta que el pedido llega a la fila.
      for (let i = 0; i < 200 && t.estado().esperan.length === 0; i++)
        await new Promise((r) => setTimeout(r, 50))
      expect(termino).toBe(false)
      expect(t.estado().esperan.map((q) => q.carpeta)).toEqual([BETA])
      t.soltar('claude-1')
      expect(await esperando).toEqual({ codigo: 0, salida: '' })
      t.soltar(sesionPcCodex('h2'))
    },
  )
})

describe('el hook en la conversación de Codex', () => {
  const IRIDIUM = { url: 'http://127.0.0.1:4567/mcp', llave: 'llave-alfa' }

  it('pide el turno a la dirección del turno, con la llave, solo para la consola de JavaScript', () => {
    const h = hooksTurnoPc(IRIDIUM, 'C:\\Windows\\System32\\curl.exe')
    const grupo = h.PreToolUse[0]
    expect(new RegExp(grupo.matcher).test('mcp__node_repl__js')).toBe(true)
    expect(new RegExp(grupo.matcher).test('mcp__pc__Click')).toBe(false)
    const { command, timeout, type, onFailure } = grupo.hooks[0]
    expect(type).toBe('command')
    // Codex lo corre con PowerShell: el programa sin comillas al principio y `@-` entre comillas (S-14).
    expect(command.startsWith('C:\\Windows\\System32\\curl.exe ')).toBe(true)
    expect(command).toContain('--data-binary "@-"')
    expect(command).toContain('Bearer llave-alfa')
    expect(command).toContain('http://127.0.0.1:4567/turno-pc')
    // Si Iridium no contesta, la herramienta no corre.
    expect(onFailure).toBe('block')
    // Espera más que lo que Iridium la hace esperar (20 min), para que la negativa llegue.
    expect(timeout).toBeGreaterThan(20 * 60)
    // Una ruta con espacios, con `&` de PowerShell.
    expect(hooksTurnoPc(IRIDIUM, 'C:\\Mis cosas\\curl.exe').PreToolUse[0].hooks[0].command).toMatch(
      /^& "C:\\Mis cosas\\curl\.exe" /,
    )
  })

  it('aprende la huella de confianza una vez por conexión; si no puede, va sin el hook', async () => {
    const pedidos: string[] = []
    const c = {
      pedir: async (metodo: string, _p: Json) => {
        pedidos.push(metodo)
        if (metodo === 'thread/start') return { thread: { id: 'efimero' } }
        if (metodo === 'hooks/list')
          return {
            data: [
              {
                hooks: [
                  { key: 'usuario', source: 'user', currentHash: 'sha256:u' },
                  {
                    key: 'C:\\<session-flags>\\config.toml:pre_tool_use:0:0',
                    source: 'sessionFlags',
                    currentHash: 'sha256:x',
                  },
                ],
              },
            ],
          }
        return {}
      },
    }
    const recordadas = new Map<string, Json>()
    const config = { plugins: { a: 1 }, hooks: hooksTurnoPc(IRIDIUM, 'curl.exe') }
    const r = await conConfianza(c, ALFA, config, recordadas)
    expect(r.hooks.state).toEqual({
      'C:\\<session-flags>\\config.toml:pre_tool_use:0:0': { trusted_hash: 'sha256:x' },
    })
    expect(r.plugins).toEqual({ a: 1 })
    await conConfianza(c, ALFA, config, recordadas)
    expect(pedidos.filter((m) => m === 'thread/start')).toHaveLength(1)
    // Sin hooks, no pide nada.
    expect(await conConfianza(c, ALFA, { plugins: {} }, recordadas)).toEqual({ plugins: {} })
    const falla = { pedir: async () => Promise.reject(new Error('no')) }
    expect(await conConfianza(falla, BETA, config, new Map())).toEqual({ plugins: { a: 1 } })
    expect(await conConfianza(falla, BETA, { hooks: config.hooks }, new Map())).toBeNull()
  })

  /** Un App Server de mentira: guarda lo que se le pide y termina cada turno enseguida. */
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
        if (m.method === 'thread/start') return r({ thread: { id: m.params.ephemeral ? 'efimero' : 'h1' } })
        if (m.method === 'hooks/list')
          return r({ data: [{ hooks: [{ key: 'k', source: 'sessionFlags', currentHash: 'sha256:h' }] }] })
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

  const conversar = async (pcPrendida: boolean) => {
    const s = servidor()
    const soltadas: string[] = []
    const motor = crearMotorCodex({
      transporte: () => s.transporte,
      iridium: () => IRIDIUM,
      turnoPc: { soltar: (sesion) => soltadas.push(sesion) },
      curl: 'curl.exe',
    })
    let listo: () => void = () => {}
    const cerrada = new Promise<void>((r) => (listo = r))
    const sesion = motor.abrir(
      {
        carpeta: ALFA,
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
    sesion.enviar('Usá la PC')
    await cerrada
    motor.cerrar()
    const inicio = s.pedidos.find((p) => p.method === 'thread/start' && !p.params.ephemeral)?.params
    return { inicio, soltadas }
  }

  it('con «Usar la PC» la conversación lleva el hook de confianza y suelta la PC al terminar el turno', async () => {
    const { inicio, soltadas } = await conversar(true)
    expect(inicio.config.hooks.PreToolUse[0].hooks[0].command).toContain('Bearer llave-alfa')
    expect(inicio.config.hooks.state).toEqual({ k: { trusted_hash: 'sha256:h' } })
    expect(soltadas).toContain(sesionPcCodex('h1'))
  })

  it('sin «Usar la PC», va sin el hook (Codex no tiene la PC)', async () => {
    const { inicio } = await conversar(false)
    expect(inicio.config?.hooks).toBeUndefined()
  })
})
