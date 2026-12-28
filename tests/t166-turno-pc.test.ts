// T-166 (frente Paridad, D-279): una IA por vez usa la PC. La segunda espera su turno y sigue sola cuando la primera la
// suelta (al terminar su turno, al detenerse o tras un rato sin usarla); se ve quién la tiene. Sin abrir Claude Code.
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  esperaLaPc,
  motivoPcOcupada,
  nombrePc,
  textoEsperandoPc,
  textoTurnoPc,
  tieneLaPc,
} from '../src/compartido/turno-pc'
import { TurnoPc } from '../src/main/app/turno-pc'
import { crearMotorFalso, type EventoMotor } from '../src/main/motor/motor'
import { turnoPcDeSesion } from '../src/main/motor/sdk'

const ALFA = 'C:\\Proyectos\\Alfa'
const BETA = 'C:\\Proyectos\\Beta'
const COPIA = 'C:\\Datos\\copias\\gamma-1\\paridad'
const SIN = { modelo: null, esfuerzo: null }

afterEach(() => vi.useRealTimers())

describe('El turno de la PC', () => {
  it('la primera la tiene en el acto; la segunda espera y sigue cuando la primera la suelta', async () => {
    const cambios: string[] = []
    const t = new TurnoPc({ alCambiar: (e) => cambios.push(textoTurnoPc(e) ?? 'libre') })
    expect(await t.pedir('a', ALFA)).toBe('tuya')
    // La misma sesión otra vez: sigue en el acto, no hace fila detrás de sí misma.
    expect(await t.pedir('a', ALFA)).toBe('tuya')
    let resultado: string | null = null
    const b = t.pedir('b', BETA).then((r) => {
      resultado = r
    })
    await Promise.resolve()
    expect(resultado).toBeNull()
    expect(esperaLaPc(t.estado(), BETA)).toBe(true)
    expect(tieneLaPc(t.estado(), ALFA)).toBe(true)
    expect(textoTurnoPc(t.estado())).toBe('La está usando Alfa · espera Beta')
    t.soltar('a')
    await b
    expect(resultado).toBe('tuya')
    expect(tieneLaPc(t.estado(), BETA)).toBe(true)
    expect(t.estado().esperan).toEqual([])
    t.soltar('b')
    expect(t.estado().tiene).toBeNull()
    expect(cambios).toEqual([
      'La está usando Alfa',
      'La está usando Alfa · espera Beta',
      'La está usando Beta',
      'libre',
    ])
  })

  it('las que esperan siguen en el orden en que la pidieron', async () => {
    const t = new TurnoPc()
    await t.pedir('a', ALFA)
    const orden: string[] = []
    const b = t.pedir('b', BETA).then(() => orden.push('b'))
    const c = t.pedir('c', COPIA).then(() => orden.push('c'))
    expect(textoTurnoPc(t.estado())).toBe('La está usando Alfa · esperan Beta y paridad')
    t.soltar('a')
    await b
    expect(orden).toEqual(['b'])
    t.soltar('b')
    await c
    expect(orden).toEqual(['b', 'c'])
  })

  it('la suelta sola tras un rato sin usarla, y pasa a la que espera', async () => {
    vi.useFakeTimers()
    const t = new TurnoPc({ sueltaMs: 1000 })
    await t.pedir('a', ALFA)
    const b = t.pedir('b', BETA)
    await vi.advanceTimersByTimeAsync(999)
    expect(tieneLaPc(t.estado(), ALFA)).toBe(true)
    await vi.advanceTimersByTimeAsync(1)
    expect(await b).toBe('tuya')
    expect(tieneLaPc(t.estado(), BETA)).toBe(true)
  })

  it('usarla de nuevo vuelve a contar el rato', async () => {
    vi.useFakeTimers()
    const t = new TurnoPc({ sueltaMs: 1000 })
    await t.pedir('a', ALFA)
    await vi.advanceTimersByTimeAsync(800)
    await t.pedir('a', ALFA)
    await vi.advanceTimersByTimeAsync(800)
    expect(tieneLaPc(t.estado(), ALFA)).toBe(true)
  })

  it('detenerse mientras espera la saca de la fila sin darle la PC', async () => {
    const t = new TurnoPc()
    await t.pedir('a', ALFA)
    const corte = new AbortController()
    const b = t.pedir('b', BETA, corte.signal)
    const c = t.pedir('c', COPIA)
    corte.abort()
    expect(await b).toBe('cancelado')
    expect(t.estado().esperan.map((q) => q.carpeta)).toEqual([COPIA])
    // Soltar una que solo esperaba también la saca.
    t.soltar('c')
    expect(await c).toBe('cancelado')
    expect(t.estado().esperan).toEqual([])
    expect(tieneLaPc(t.estado(), ALFA)).toBe(true)
  })

  it('si espera de más, no la tiene: «ocupada»', async () => {
    vi.useFakeTimers()
    const t = new TurnoPc({ esperaMaxMs: 5000 })
    await t.pedir('a', ALFA)
    const b = t.pedir('b', BETA)
    await vi.advanceTimersByTimeAsync(5000)
    expect(await b).toBe('ocupada')
    expect(t.estado().esperan).toEqual([])
  })

  it('una copia en paralelo se nombra con su frente', async () => {
    const t = new TurnoPc()
    t.conectar({
      deCopia: (c) => (c === COPIA ? { proyecto: 'C:\\Proyectos\\Gamma', frente: 'paridad' } : null),
    })
    await t.pedir('c', COPIA)
    const quien = t.estado().tiene
    expect(quien).toEqual({ carpeta: COPIA, proyecto: 'C:\\Proyectos\\Gamma', frente: 'paridad' })
    if (!quien) throw new Error('sin dueño')
    expect(nombrePc(quien)).toBe('Gamma · paridad')
    expect(nombrePc(quien, (r) => (r.endsWith('Gamma') ? 'Gamma Studio' : null))).toBe(
      'Gamma Studio · paridad',
    )
  })
})

describe('Cómo se dice', () => {
  it('la línea de la conversación que espera', () => {
    expect(textoEsperandoPc('Alfa')).toBe('Esperando la PC: la tiene Alfa')
    expect(textoEsperandoPc(null)).toBe('Esperando la PC')
  })
  it('lo que lee la IA si esperó de más', () => {
    const m = motivoPcOcupada({ carpeta: ALFA, proyecto: ALFA, frente: null }, 20)
    expect(m).toContain('(Alfa)')
    expect(m).toContain('20 minutos')
  })
  it('las carpetas se comparan como en Windows', () => {
    const t = { tiene: null, esperan: [{ carpeta: 'c:/proyectos/beta/', proyecto: BETA, frente: null }] }
    expect(esperaLaPc(t, BETA)).toBe(true)
  })
})

describe('En la sesión de Claude Code', () => {
  const pc = { ejecutable: 'C:\\windows-mcp.exe' }

  it('sin la PC o sin turno, no suma el hook', () => {
    expect(turnoPcDeSesion(undefined, pc, 's', ALFA)).toEqual({})
    expect(turnoPcDeSesion(new TurnoPc(), null, 's', ALFA)).toEqual({})
  })

  it('con la PC, antes de cada herramienta de la PC pide el turno y, si la tiene otra, espera', async () => {
    const t = new TurnoPc()
    const { hooks } = turnoPcDeSesion(t, pc, 'b', BETA)
    const m = hooks?.PreToolUse?.[0]
    expect(m?.matcher).toBe('^mcp__pc__')
    expect(m?.onFailure).toBe('block')
    // Espera más que lo máximo de la fila: la deja decidir a ella.
    expect(m?.timeout).toBeGreaterThan(20 * 60)
    const hook = m?.hooks[0]
    if (!hook) throw new Error('sin hook')
    await t.pedir('a', ALFA)
    const senal = new AbortController().signal
    let salida: unknown = null
    const corre = hook({ hook_event_name: 'PreToolUse', tool_name: 'mcp__pc__Click' } as never, 'u1', {
      signal: senal,
    }).then((r) => {
      salida = r
    })
    await Promise.resolve()
    expect(salida).toBeNull()
    t.soltar('a')
    await corre
    expect(salida).toEqual({ continue: true })
  })

  it('si la conversación se detiene mientras espera, la herramienta no corre', async () => {
    const t = new TurnoPc()
    await t.pedir('a', ALFA)
    const hook = turnoPcDeSesion(t, pc, 'b', BETA).hooks?.PreToolUse?.[0]?.hooks[0]
    if (!hook) throw new Error('sin hook')
    const corte = new AbortController()
    const corre = hook({ hook_event_name: 'PreToolUse' } as never, 'u1', { signal: corte.signal })
    corte.abort()
    expect(await corre).toMatchObject({
      hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny' },
    })
  })
})

describe('Con el motor falso', () => {
  it('dos conversaciones con «usar la pc»: la segunda espera a que la primera termine su turno', async () => {
    const t = new TurnoPc()
    const motor = crearMotorFalso({ pasoMs: 25, turnoPc: t })
    const pc = { ejecutable: 'C:\\windows-mcp.exe' }
    const fin = (eventos: EventoMotor[]) =>
      new Promise<void>((r) => {
        const mirar = setInterval(() => {
          if (eventos.some((e) => e.tipo === 'turno')) {
            clearInterval(mirar)
            r()
          }
        }, 2)
      })
    const deA: EventoMotor[] = []
    const deB: EventoMotor[] = []
    const vistos: string[] = []
    t.conectar({ alCambiar: (e) => vistos.push(textoTurnoPc(e) ?? 'libre') })
    motor
      .abrir({ carpeta: ALFA, conversacion: null, instruccion: '', ajuste: SIN, tono: null, pc }, (e) =>
        deA.push(e),
      )
      .enviar('usar la pc')
    // La segunda empieza un poco después: cuando pide la PC, la tiene la primera (con pasos de 25 ms, que su turno no
    // termine antes).
    await new Promise((r) => setTimeout(r, 25))
    motor
      .abrir({ carpeta: BETA, conversacion: null, instruccion: '', ajuste: SIN, tono: null, pc }, (e) =>
        deB.push(e),
      )
      .enviar('usar la pc')
    await Promise.all([fin(deA), fin(deB)])
    expect(vistos).toContain('La está usando Alfa · espera Beta')
    expect(vistos).toContain('La está usando Beta')
    expect(vistos.at(-1)).toBe('libre')
    // La primera terminó su turno antes de que la segunda usara la PC.
    const terminoA = vistos.indexOf('La está usando Beta')
    expect(terminoA).toBeGreaterThan(vistos.indexOf('La está usando Alfa · espera Beta'))
  })
})
