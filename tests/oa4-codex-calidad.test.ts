// OA-I4: la calidad de Codex (frente OpenAI). Lo que pasa sin Codex en la PC, sin sesión de ChatGPT, con el uso
// agotado, con una conversación vieja (que Codex ya no tiene, o con un modelo que ya no ofrece) y si Codex cambia lo
// que manda (es experimental): siempre termina el turno, dice qué pasó con el nombre de Codex y no toca la sesión de
// Claude.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { ajusteVigente, type Entrada, type ModeloIa } from '../src/compartido/puente'
import { Conversaciones } from '../src/main/app/conversacion'
import { leerPreguntasAbiertas } from '../src/main/app/proyectos'
import { ArchivoSesiones } from '../src/main/infra/sesiones'
import { crearMotorCodex, esConversacionPerdida, type TransporteCodex } from '../src/main/motor/codex'
import { crearMotorFalso, type EventoMotor, type OpcionesSesion } from '../src/main/motor/motor'
import { codexDesdeMotor, crearMotorRepartidor } from '../src/main/motor/repartidor'

const CARPETA = 'D:\\Proyectos\\Alfa'

// biome-ignore lint/suspicious/noExplicitAny: el protocolo simulado es JSON suelto.
type Json = any

interface Simulado {
  /** La cuenta de `account/read` (undefined: ChatGPT gratis). */
  cuenta?: Json
  /** El error de un pedido, por método (como lo manda Codex: `{ code, message }`). */
  errores?: Record<string, string>
  /** Cómo termina el turno. */
  fin?: Json
  /** Avisos de más antes de terminar el turno (lo que Codex podría sumar en otra versión). */
  extra?: string[]
  /** No contesta nunca este método. */
  mudo?: string
}

/** Un App Server de mentira, con lo que hace falta para cada caso. */
function servidor(o: Simulado = {}) {
  const pedidos: { method: string; params: Json }[] = []
  let escuchar: (l: string) => void = () => {}
  let alCerrar: (m: string) => void = () => {}
  const linea = (l: string) => setTimeout(() => escuchar(l), 1)
  const mandar = (m: Json) => linea(JSON.stringify(m))
  const transporte: TransporteCodex = {
    escribir(l) {
      const m = JSON.parse(l)
      if (m.id === undefined) return
      pedidos.push({ method: m.method, params: m.params })
      if (m.method === o.mudo) return
      const error = o.errores?.[m.method]
      if (error) return mandar({ id: m.id, error: { code: -32600, message: error } })
      const r = (result: Json) => mandar({ id: m.id, result })
      switch (m.method) {
        case 'account/read':
          return r({ account: o.cuenta === undefined ? { type: 'chatgpt', planType: 'free' } : o.cuenta })
        case 'model/list':
          return r({
            data: [
              {
                id: 'gpt-mini',
                displayName: 'GPT mini',
                isDefault: true,
                supportedReasoningEfforts: ['low'],
              },
              { id: 'gpt-caro', displayName: 'GPT caro', supportedReasoningEfforts: ['low', 'high'] },
            ],
          })
        case 'account/rateLimits/read':
          return r({
            rateLimits: {
              primary: { usedPercent: 100, resetsAt: 1_800_000_000 },
              rateLimitReachedType: 'primary',
            },
          })
        case 'thread/start':
        case 'thread/resume':
          return r({ thread: { id: m.params.threadId ?? 'h1' } })
        case 'turn/start':
          r({ turn: { id: 't1' } })
          setTimeout(() => {
            for (const x of o.extra ?? []) linea(x)
            mandar({
              method: 'item/completed',
              params: {
                threadId: 'h1',
                item: { type: 'agentMessage', text: 'Listo.', phase: 'final_answer' },
              },
            })
            mandar({
              method: 'turn/completed',
              params: { threadId: 'h1', turn: { id: 't1', status: 'completed', items: [], ...o.fin } },
            })
          }, 5)
          return
        default:
          return r({})
      }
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

/** Abre una sesión, manda un mensaje y junta los eventos hasta que se cierra. */
function unTurno(
  abrir: (
    o: OpcionesSesion,
    alEvento: (e: EventoMotor) => void,
  ) => {
    enviar(t: string): boolean
  },
  cambio: Partial<OpcionesSesion> = {},
): Promise<EventoMotor[]> {
  const eventos: EventoMotor[] = []
  return new Promise((listo) => {
    const s = abrir(
      {
        carpeta: CARPETA,
        conversacion: null,
        instruccion: '',
        ajuste: { modelo: null, esfuerzo: null },
        tono: null,
        ...cambio,
      },
      (e) => {
        eventos.push(e)
        if (e.tipo === 'cerrada') listo(eventos)
      },
    )
    expect(s.enviar('Seguí')).toBe(true)
  })
}
const turnoDe = (eventos: EventoMotor[]) => eventos.find((e) => e.tipo === 'turno')

describe('Codex: el uso agotado', () => {
  it('dice cuándo se libera, con el uso de la cuenta', async () => {
    const s = servidor({
      fin: { status: 'failed', error: { message: 'Usage limit', codexErrorInfo: 'usageLimitExceeded' } },
    })
    const eventos = await unTurno(crearMotorCodex({ transporte: () => s.transporte }).abrir)
    expect(turnoDe(eventos)).toMatchObject({
      resultado: 'error',
      falla: { tipo: 'uso-agotado', libera: 1_800_000_000_000 },
    })
  })
})

describe('Codex: una conversación vieja', () => {
  it('reconoce lo que dice Codex de una conversación que ya no tiene (probado con el real)', () => {
    expect(esConversacionPerdida('no rollout found for thread id 0199aaaa-bbbb')).toBe(true)
    expect(esConversacionPerdida('thread not loaded: 0199aaaa')).toBe(true)
    expect(esConversacionPerdida('invalid session id: invalid character')).toBe(true)
    expect(esConversacionPerdida('Codex no respondió a turn/start')).toBe(false)
  })

  it('una que Codex ya no tiene termina como perdida, sin empezar un turno', async () => {
    const s = servidor({ errores: { 'thread/resume': 'no rollout found for thread id h9' } })
    const eventos = await unTurno(crearMotorCodex({ transporte: () => s.transporte }).abrir, {
      conversacion: 'codex:h9',
    })
    expect(turnoDe(eventos)).toMatchObject({ resultado: 'error', falla: { tipo: 'perdida' } })
    expect(s.pedidos.some((p) => p.method === 'turn/start')).toBe(false)
  })

  it('con un modelo que Codex ya no ofrece, trabaja con el de la cuenta; con uno que sigue, con ese', async () => {
    const s = servidor()
    const abrir = crearMotorCodex({ transporte: () => s.transporte }).abrir
    await unTurno(abrir, {
      conversacion: 'codex:h1',
      ajuste: { modelo: 'codex:gpt-viejo', esfuerzo: 'high' },
    })
    expect(s.pedidos.find((p) => p.method === 'turn/start')?.params).toMatchObject({
      model: 'gpt-mini',
      effort: 'low',
    })
    s.pedidos.length = 0
    await unTurno(abrir, { conversacion: 'codex:h1', ajuste: { modelo: 'codex:gpt-caro', esfuerzo: 'high' } })
    expect(s.pedidos.find((p) => p.method === 'turn/start')?.params).toMatchObject({
      model: 'gpt-caro',
      effort: 'high',
    })
  })
})

describe('Codex: sin sesión de ChatGPT', () => {
  it('si el turno no arranca y la cuenta ya no es de ChatGPT, termina como sin sesión; con cuenta, como falla', async () => {
    const sinCuenta = servidor({ cuenta: null, errores: { 'turn/start': 'Unauthorized' } })
    const eventos = await unTurno(crearMotorCodex({ transporte: () => sinCuenta.transporte }).abrir)
    expect(turnoDe(eventos)).toMatchObject({ resultado: 'error', falla: { tipo: 'sin-sesion' } })

    const conCuenta = servidor({ errores: { 'turn/start': 'Algo raro' } })
    const eventos2 = await unTurno(crearMotorCodex({ transporte: () => conCuenta.transporte }).abrir)
    expect(turnoDe(eventos2)).toMatchObject({
      resultado: 'error',
      motivo: 'Algo raro',
      falla: { tipo: 'falla' },
    })
  })

  it('un turno que Codex corta por la sesión también', async () => {
    const s = servidor({
      fin: { status: 'failed', error: { message: '401', codexErrorInfo: 'unauthorized' } },
    })
    const eventos = await unTurno(crearMotorCodex({ transporte: () => s.transporte }).abrir)
    expect(turnoDe(eventos)).toMatchObject({ falla: { tipo: 'sin-sesion' } })
  })
})

describe('Codex: sin Codex o sin respuesta', () => {
  it('si su programa no está, el turno termina con el motivo (no se cuelga)', async () => {
    const motor = crearMotorCodex({
      transporte: () => {
        throw new Error('No encuentro el Codex que trae Iridium')
      },
    })
    const eventos = await unTurno(motor.abrir)
    expect(turnoDe(eventos)).toMatchObject({
      resultado: 'error',
      motivo: 'No encuentro el Codex que trae Iridium',
      falla: { tipo: 'falla' },
    })
    await expect(motor.cuenta()).rejects.toThrow()
  })

  it('si Codex no contesta, se da por perdido a tiempo', async () => {
    const s = servidor({ mudo: 'thread/start' })
    const eventos = await unTurno(crearMotorCodex({ transporte: () => s.transporte, esperaMs: 50 }).abrir)
    expect(turnoDe(eventos)).toMatchObject({
      resultado: 'error',
      motivo: 'Codex no respondió a thread/start',
    })
  })

  it('si Codex cambia lo que manda, lo que no conoce se deja pasar y el turno termina igual', async () => {
    const s = servidor({
      extra: [
        'esto no es JSON',
        JSON.stringify({ method: 'algo/nuevo', params: { threadId: 'h1' } }),
        JSON.stringify({ method: 'item/completed', params: { threadId: 'h1', item: { type: 'cosaNueva' } } }),
        JSON.stringify({ method: 'item/completed', params: { threadId: 'h1' } }),
        JSON.stringify({ method: 'thread/tokenUsage/updated', params: { threadId: 'h1', tokenUsage: {} } }),
      ],
    })
    const eventos = await unTurno(crearMotorCodex({ transporte: () => s.transporte }).abrir)
    expect(turnoDe(eventos)).toMatchObject({ resultado: 'ok' })
    expect(eventos.filter((e) => e.tipo === 'mensaje')).toHaveLength(1)
  })
})

describe('El repartidor sin Codex en la PC', () => {
  it('una conversación de Codex dice que falta Codex; una nueva con un modelo de Codex va con Claude', async () => {
    const abiertas: OpcionesSesion[] = []
    const claude = crearMotorFalso({ pasoMs: 1 })
    const motor = crearMotorRepartidor(
      {
        ...claude,
        abrir: (o, e) => {
          abiertas.push(o)
          return claude.abrir(o, e)
        },
      },
      null,
    )
    const vieja = await unTurno(motor.abrir, { conversacion: 'codex:h1' })
    expect(turnoDe(vieja)).toMatchObject({ resultado: 'error', falla: { tipo: 'sin-codex' } })
    expect(abiertas).toHaveLength(0)
    expect(await motor.mensajes(CARPETA, 'codex:h1')).toEqual([])
    expect(await motor.contexto(CARPETA, 'codex:h1')).toBeNull()

    const nueva = await unTurno(motor.abrir, {
      ajuste: { modelo: 'codex:gpt-mini', esfuerzo: 'low' },
      apagados: ['codex:notion', 'github'],
    })
    expect(turnoDe(nueva)).toMatchObject({ resultado: 'ok' })
    expect(abiertas[0]?.ajuste).toEqual({ modelo: null, esfuerzo: null })
    expect(abiertas[0]?.apagados).toEqual(['github'])
  })
})

describe('el ajuste que vale hoy (OA-I4)', () => {
  const modelo = (id: string): ModeloIa => ({
    id,
    nombre: id,
    descripcion: '',
    esfuerzos: [],
    modeloReal: id,
    esfuerzoPredeterminado: null,
  })
  const modelos = [modelo('default'), modelo('codex:gpt-mini')]

  it('un modelo de Codex que no se ofrece cuenta como sin elegir; lo demás queda igual', () => {
    expect(ajusteVigente({ modelo: 'codex:gpt-viejo', esfuerzo: 'high' }, modelos)).toEqual({
      modelo: null,
      esfuerzo: null,
    })
    expect(ajusteVigente({ modelo: 'codex:gpt-mini', esfuerzo: 'low' }, modelos)).toEqual({
      modelo: 'codex:gpt-mini',
      esfuerzo: 'low',
    })
    // Uno de Claude no se toca (Claude decide), ni nada mientras no se sabe qué modelos hay.
    expect(ajusteVigente({ modelo: 'opus-viejo', esfuerzo: null }, modelos).modelo).toBe('opus-viejo')
    expect(ajusteVigente({ modelo: 'codex:gpt-viejo', esfuerzo: null }, null).modelo).toBe('codex:gpt-viejo')
  })
})

describe('lo que dice la conversación cuando Codex falla', () => {
  let dir: string
  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'iridium-oa4-'))
  })
  afterEach(async () => {
    await rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 })
  })

  const MODELO: ModeloIa = {
    id: 'codex:gpt-falso-mini',
    nombre: 'GPT falso mini',
    descripcion: '',
    esfuerzos: ['low'],
    modeloReal: 'gpt-falso-mini',
    esfuerzoPredeterminado: 'low',
    motor: 'codex',
  }

  async function armar(codex: boolean) {
    const alfa = join(dir, 'Alfa')
    await mkdir(join(alfa, 'docs'), { recursive: true })
    await writeFile(join(alfa, 'docs', 'estado.md'), '# Estado\n\n## Preguntas abiertas\n(ninguna)\n')
    const entradas: Entrada[] = []
    const fichas: (string | null)[] = []
    let sesionesPerdidas = 0
    const motor = crearMotorRepartidor(
      crearMotorFalso({ pasoMs: 1 }),
      codex ? codexDesdeMotor(crearMotorFalso({ pasoMs: 1 }), [MODELO]) : null,
    )
    const c = new Conversaciones({
      motor,
      registro: new ArchivoSesiones(join(dir, 'datos', 'sesiones.json')),
      preguntas: leerPreguntasAbiertas,
      ajuste: async () => ({ modelo: MODELO.id, esfuerzo: 'low' }),
      alPerderSesion: () => {
        sesionesPerdidas++
      },
      alCambio: (x) => {
        entradas.push(...x.entradas)
        if (x.ficha && x.ficha.estado === 'error') fichas.push(x.ficha.motivo)
      },
    })
    const turno = async (texto: string) => {
      const antes = fichas.length
      await c.seguir(alfa, { nueva: true, texto })
      const fin = Date.now() + 5000
      while (fichas.length === antes) {
        if (Date.now() > fin) throw new Error('No terminó a tiempo')
        await new Promise((r) => setTimeout(r, 5))
      }
    }
    return { turno, entradas, fichas, perdidas: () => sesionesPerdidas }
  }
  const avisos = (e: Entrada[]) => e.flatMap((x) => (x.tipo === 'aviso' ? [x.texto] : []))

  it('sin sesión: lo dice de Codex, con dónde iniciarla, y no da por perdida la sesión de Claude', async () => {
    const { turno, entradas, fichas, perdidas } = await armar(true)
    await turno('Probá sin sesión')
    expect(avisos(entradas).at(-1)).toContain('Codex no tiene sesión con tu cuenta de ChatGPT')
    expect(avisos(entradas).at(-1)).toContain('Ajustes › IA › Cuenta de Codex')
    expect(entradas.some((x) => x.tipo === 'sin-sesion')).toBe(false)
    expect(fichas.at(-1)).toBe('Codex no tiene sesión con ChatGPT')
    expect(perdidas()).toBe(0)
  })

  it('el uso agotado y sin conexión llevan el nombre de Codex', async () => {
    const { turno, entradas, fichas } = await armar(true)
    await turno('Probá agotado')
    expect(entradas.find((x) => x.tipo === 'uso-agotado')).toMatchObject({ codex: true })
    expect(fichas.at(-1)).toBe('Se agotó el uso de Codex')
    await turno('Probá sin red')
    expect(avisos(entradas).at(-1)).toContain('No hay conexión con Codex')
  })

  it('sin Codex en la PC, una conversación nueva con su modelo guardado trabaja con Claude', async () => {
    const { turno, entradas } = await armar(false)
    await turno('Probá falla')
    // El Claude falso falla a pedido: lo importante es que respondió Claude y no Codex.
    expect(avisos(entradas).at(-1)).toContain('La sesión falló')
  })
})
