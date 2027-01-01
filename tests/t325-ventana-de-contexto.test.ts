// T-325: el tamaño del contexto es siempre la ventana con la que Claude Code trabaja, no el límite del modelo.
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ContextoConversacion } from '../src/compartido/puente'
import type { EventoMotor } from '../src/main/motor/motor'
import { crearMotorSdk } from '../src/main/motor/sdk'
import { claveDeModelo, conVentana, VentanasDeContexto } from '../src/main/motor/ventanas'

const HAIKU = 'claude-haiku-5-5'
const sdk = vi.hoisted(() => ({ query: vi.fn(), historial: vi.fn() }))
vi.mock('@anthropic-ai/claude-agent-sdk', () => ({
  query: sdk.query,
  getSessionMessages: sdk.historial,
  getSubagentMessages: async () => [],
  listSessions: async () => [],
}))

/** Como se midió: hasta que termina la primera respuesta dice 1M (el límite) y después 400k (la ventana). */
function sesionFalsa(
  entrada: AsyncIterator<unknown>,
  respuestas: number,
  resultado: 'success' | 'error_during_execution' = 'success',
  memoria?: { normal: number; maximo: number },
) {
  let maximo = 1_000_000
  const ventana = memoria?.maximo ?? 400_000
  const pausa = () => new Promise((r) => setTimeout(r, 200))
  async function* mensajes() {
    await entrada.next()
    for (let i = 1; i <= respuestas; i++) {
      if (i > 1) maximo = ventana
      yield {
        type: 'assistant',
        parent_tool_use_id: null,
        message: {
          id: `m${i}`,
          model: HAIKU,
          content: [{ type: 'text', text: 'ok' }],
          usage: { input_tokens: i * 20_000 },
        },
      }
      await pausa()
    }
    if (respuestas > 0 && resultado === 'success') maximo = ventana
    yield { type: 'result', subtype: resultado, is_error: resultado !== 'success', errors: [] }
  }
  return Object.assign(mensajes(), {
    getContextUsage: async () => ({
      model: HAIKU,
      totalTokens: 40_000,
      maxTokens: maximo,
      percentage: (40_000 / maximo) * 100,
      categories: [
        { id: 'messages', name: 'Messages', kind: 'used', tokens: 40_000 },
        { id: 'free_space', name: 'Free space', kind: 'free', tokens: maximo - 73_000 },
        { id: 'autocompact_buffer', name: 'Buffer', kind: 'buffer', tokens: 33_000 },
      ],
    }),
    usage_EXPERIMENTAL_MAY_CHANGE_DO_NOT_RELY_ON_THIS_API_YET: async () => ({ rate_limits_available: false }),
    supportedCommands: async () => [],
    interrupt: async () => {},
    close: () => {},
  })
}

let raiz: string
let archivo: string
beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-t325-'))
  archivo = join(raiz, 'datos', 'ventanas-contexto.json')
})
afterEach(async () => {
  vi.clearAllMocks()
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 })
})

async function turno(
  respuestas: number,
  resultado?: 'success' | 'error_during_execution',
  memoria?: { normal: number; maximo: number },
): Promise<ContextoConversacion[]> {
  sdk.query.mockImplementation((q: { prompt: AsyncGenerator<unknown> }) =>
    sesionFalsa(q.prompt, respuestas, resultado, memoria),
  )
  const eventos: EventoMotor[] = []
  const motor = crearMotorSdk({ archivoVentanas: archivo })
  motor
    .abrir(
      {
        carpeta: raiz,
        conversacion: null,
        instruccion: '',
        ajuste: { modelo: null, esfuerzo: null },
        ...(memoria ? { memoria } : {}),
      } as Parameters<typeof motor.abrir>[0],
      (e) => eventos.push(e),
    )
    .enviar('hola')
  await vi.waitFor(() => expect(eventos.some((e) => e.tipo === 'contexto' && !e.enVivo)).toBe(true), 3000)
  return eventos.flatMap((e) => (e.tipo === 'contexto' ? [e.contexto] : []))
}

describe('una conversación con un modelo de ventana más chica que su límite (T-325)', () => {
  it('nunca muestra el límite: la primera vez espera a saber la ventana, y después la recuerda', async () => {
    const primera = await turno(2)
    expect(primera.map((c) => c.maximo)).toEqual([400_000, 400_000])
    expect(primera[0]?.usados).toBe(40_000)
    // Otra vez que se abre Iridium: ya la sabe desde la primera respuesta.
    const segunda = await turno(2)
    expect(segunda.map((c) => [c.usados, c.maximo])).toEqual([
      [20_000, 400_000],
      [40_000, 400_000],
      [40_000, 400_000],
    ])
  })

  it('un turno que falla o se corta no enseña el límite, y usa la ventana aprendida', async () => {
    await turno(1, 'error_during_execution')
    expect(await new VentanasDeContexto(archivo).de(HAIKU)).toBeNull()
    await turno(1)
    const [sinRespuesta] = await turno(0, 'error_during_execution')
    expect(sinRespuesta).toMatchObject({ maximo: 400_000, porcentaje: 10 })
    expect(sinRespuesta?.categorias?.find((c) => c.clase === 'libre')?.tokens).toBe(327_000)
  })

  it('con la memoria completa dice su máximo, y no cambia lo normal del modelo (T-448)', async () => {
    await turno(1)
    const completa = await turno(2, 'success', { normal: 400_000, maximo: 1_000_000 })
    expect(completa.map((c) => c.maximo)).toEqual([1_000_000, 1_000_000, 1_000_000])
    expect(await new VentanasDeContexto(archivo).de(HAIKU)).toBe(400_000)
  })

  it('una guardada usa la ventana aprendida, sin abrir una sesión; sin saberla, no muestra nada', async () => {
    sdk.historial.mockResolvedValue([
      {
        type: 'assistant',
        parent_tool_use_id: null,
        message: { model: HAIKU, content: [], usage: { input_tokens: 100_000 } },
      },
    ])
    expect(await crearMotorSdk({ archivoVentanas: archivo }).contexto(raiz, 'x')).toBeNull()
    await new VentanasDeContexto(archivo).aprender(HAIKU, 400_000)
    expect(await crearMotorSdk({ archivoVentanas: archivo }).contexto(raiz, 'x')).toMatchObject({
      usados: 100_000,
      maximo: 400_000,
      porcentaje: 25,
    })
    expect(sdk.query).not.toHaveBeenCalled()
  })
})

describe('las ventanas recordadas', () => {
  it('el modelo con fecha o con variante es el mismo; otra versión, no', () => {
    expect(claveDeModelo('claude-haiku-4-5-20251001')).toBe('claude-haiku-4-5')
    expect(claveDeModelo('claude-opus-5-6[1m]')).toBe('claude-opus-5-6')
    expect(claveDeModelo('claude-opus-5')).not.toBe(claveDeModelo('claude-opus-5-6'))
  })

  it('con el archivo roto empieza de nuevo y lo reemplaza', async () => {
    await new VentanasDeContexto(archivo).aprender(HAIKU, 400_000)
    await writeFile(archivo, '{roto')
    const v = new VentanasDeContexto(archivo)
    expect(await v.de(HAIKU)).toBeNull()
    await v.aprender(HAIKU, 300_000)
    expect(JSON.parse(await readFile(archivo, 'utf8'))).toEqual({ version: 1, modelos: { [HAIKU]: 300_000 } })
  })

  it('con la misma ventana, el contexto queda igual', () => {
    const c = { usados: 1, maximo: 10, porcentaje: 10, categorias: null, cacheMs: null, ultimoPedido: null }
    expect(conVentana(c, 10)).toBe(c)
  })
})
