// T-156 (frente Paridad): ver mejor en la conversación cuando la IA delega en un subagente. Las reglas de la línea
// (`compartido/agentes.ts`), el seguidor en vivo con mensajes como los del Agent SDK, lo guardado al reabrir y la app
// con el motor falso. Sin abrir Claude Code.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { SDKMessage, SessionMessage } from '@anthropic-ai/claude-agent-sdk'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  type AgenteTrabajo,
  duracionCorta,
  lineaDeAgente,
  MAX_PASOS_AGENTE,
  nombreDeAgente,
  sumarPasos,
  tokensCortos,
} from '../src/compartido/agentes'
import type { CambioConversacion, Entrada } from '../src/compartido/puente'
import { Conversaciones } from '../src/main/app/conversacion'
import { leerPreguntasAbiertas } from '../src/main/app/proyectos'
import { ArchivoSesiones } from '../src/main/infra/sesiones'
import { crearMotorFalso } from '../src/main/motor/motor'
import { AgentesEnVivo, agentesDeJsonl, mensajesDeHistorial, mensajesDeIa } from '../src/main/motor/sdk'

const carpeta = 'C:/Alfa'

const base = (cambio: Partial<AgenteTrabajo> = {}): AgenteTrabajo => ({
  id: 'toolu_1',
  tipo: 'Explore',
  estado: 'trabajando',
  pasos: [],
  usos: null,
  tokens: null,
  duracionMs: null,
  ...cambio,
})

describe('la línea de un subagente', () => {
  it('dice cómo va en palabras: trabajando, terminó, falló o se detuvo', () => {
    expect(lineaDeAgente(base({ usos: 6, duracionMs: 40_000 }))).toBe('Trabajando · 40 s · 6 pasos')
    expect(lineaDeAgente(base({ estado: 'listo', usos: 16, tokens: 107_973, duracionMs: 125_000 }))).toBe(
      'Terminó en 2 min · 16 pasos · 108 mil tokens',
    )
    expect(lineaDeAgente(base({ estado: 'fallo', usos: 3, duracionMs: 30_000 }))).toBe(
      'Falló a los 30 s · 3 pasos',
    )
    expect(lineaDeAgente(base({ estado: 'detenido', usos: 1 }))).toBe('Se detuvo · 1 paso')
    // Sin datos (una conversación vieja), vacía; sin usos, cuenta los pasos que vio.
    expect(lineaDeAgente(base({ estado: null }))).toBe('')
    expect(lineaDeAgente(base({ pasos: [{ accion: 'Leyó', objeto: 'a.md' }] }))).toBe('Trabajando · 1 paso')
  })

  it('el tiempo, los tokens y el tipo, cortos', () => {
    expect(duracionCorta(8_200)).toBe('8 s')
    expect(duracionCorta(65 * 60_000)).toBe('1 h 5 min')
    expect(tokensCortos(850)).toBe('850 tokens')
    expect(tokensCortos(1_240_000)).toBe('1,2 millones de tokens')
    expect(nombreDeAgente('general-purpose')).toBe('General')
    expect(nombreDeAgente('iridium:verificador')).toBe('verificador')
    expect(nombreDeAgente(null)).toBeNull()
  })

  it('guarda hasta los últimos 200 pasos y cuenta los de antes', () => {
    const muchos = Array.from({ length: MAX_PASOS_AGENTE + 5 }, (_, i) => ({
      accion: 'Leyó',
      objeto: `${i}.md`,
    }))
    const a = sumarPasos(base(), muchos)
    expect(a.pasos).toHaveLength(MAX_PASOS_AGENTE)
    expect(a.pasosOcultos).toBe(5)
    expect(a.pasos[0]?.objeto).toBe('5.md')
    expect(lineaDeAgente(a)).toBe(`Trabajando · ${MAX_PASOS_AGENTE + 5} pasos`)
  })
})

const lanzar = {
  type: 'tool_use',
  id: 'toolu_1',
  name: 'Agent',
  input: { subagent_type: 'Explore', description: 'Revisar los documentos', prompt: 'Mirá docs/' },
}

describe('en vivo', () => {
  it('la herramienta Agent trae su subagente trabajando, con el tipo que pidió la IA', () => {
    const [m] = mensajesDeIa([lanzar], carpeta, 1)
    expect(m).toEqual({
      tipo: 'herramienta',
      accion: 'Le pidió a un agente',
      objeto: 'Revisar los documentos',
      ahora: 'Delegando en un agente',
      agente: base(),
    })
    // Las otras herramientas, como antes.
    expect(
      mensajesDeIa([{ type: 'tool_use', id: 'x', name: 'Read', input: {} }], carpeta, 1)[0],
    ).not.toHaveProperty('agente')
  })

  it('suma los pasos del subagente, su gasto y cuándo termina', () => {
    const v = new AgentesEnVivo(carpeta)
    v.lanzado(base())
    const m = (x: unknown) => v.mensaje(x as SDKMessage)
    // Lo que hace adentro llega con el id de la herramienta que lo lanzó.
    expect(
      m({
        type: 'assistant',
        parent_tool_use_id: 'toolu_1',
        message: {
          content: [
            { type: 'tool_use', id: 'a', name: 'Read', input: { file_path: 'C:/Alfa/docs/estado.md' } },
          ],
        },
      })[0]?.pasos,
    ).toEqual([{ accion: 'Leyó', objeto: 'docs/estado.md' }])
    // El avance llega por la tarea, que se une a la herramienta con task_started.
    expect(m({ type: 'system', subtype: 'task_started', task_id: 't1', tool_use_id: 'toolu_1' })).toEqual([])
    expect(
      m({
        type: 'system',
        subtype: 'task_progress',
        task_id: 't1',
        usage: { tool_uses: 4, total_tokens: 9_000, duration_ms: 12_000 },
      })[0],
    ).toMatchObject({ usos: 4, tokens: 9_000, duracionMs: 12_000, estado: 'trabajando' })
    // Lo de otro subagente (o de uno no seguido) no cambia nada.
    expect(m({ type: 'assistant', parent_tool_use_id: 'otro', message: { content: [lanzar] } })).toEqual([])
    // El resultado de su herramienta: terminó, con lo que gastó en total.
    const [fin] = m({
      type: 'user',
      parent_tool_use_id: null,
      message: { content: [{ type: 'tool_result', tool_use_id: 'toolu_1', content: 'Listo' }] },
      tool_use_result: {
        status: 'completed',
        totalToolUseCount: 5,
        totalTokens: 11_000,
        totalDurationMs: 15_000,
      },
    })
    expect(fin).toMatchObject({ estado: 'listo', usos: 5, tokens: 11_000, duracionMs: 15_000 })
    expect(fin?.pasos).toHaveLength(1)
  })

  it('uno de fondo sigue trabajando después del resultado y termina con su aviso', () => {
    const v = new AgentesEnVivo(carpeta)
    v.lanzado(base())
    const m = (x: unknown) => v.mensaje(x as SDKMessage)
    m({
      type: 'system',
      subtype: 'task_started',
      task_id: 't1',
      tool_use_id: 'toolu_1',
      is_backgrounded: true,
    })
    expect(
      m({
        type: 'user',
        parent_tool_use_id: null,
        message: { content: [{ type: 'tool_result', tool_use_id: 'toolu_1', content: 'Lanzado' }] },
        tool_use_result: { status: 'async_launched', agentId: 'a1' },
      }),
    ).toEqual([])
    // Detener el turno no lo toca mientras siga vivo de fondo.
    expect(v.detener(new Set(['t1']))).toEqual([])
    const [fin] = m({
      type: 'system',
      subtype: 'task_notification',
      task_id: 't1',
      status: 'failed',
      usage: { tool_uses: 2, total_tokens: 500, duration_ms: 3_000 },
    })
    expect(fin).toMatchObject({ estado: 'fallo', usos: 2 })
  })

  it('al detener la sesión, el que trabajaba queda detenido', () => {
    const v = new AgentesEnVivo(carpeta)
    v.lanzado(base())
    v.lanzado(base({ id: 'toolu_2', estado: 'listo' }))
    expect(v.detener().map((a) => [a.id, a.estado])).toEqual([['toolu_1', 'detenido']])
    expect(v.detener()).toEqual([])
  })
})

describe('al reabrir una conversación', () => {
  const historial = [
    { type: 'user', uuid: 'u1', parent_tool_use_id: null, message: { content: 'Revisá todo' } },
    { type: 'assistant', uuid: 'a1', parent_tool_use_id: null, message: { content: [lanzar] } },
    {
      type: 'assistant',
      uuid: 'a2',
      parent_tool_use_id: null,
      message: { content: [{ ...lanzar, id: 'toolu_2', input: { description: 'Uno sin resultado' } }] },
    },
  ] as unknown as SessionMessage[]

  it('el subagente sale con lo que Claude Code guardó de él; sin resultado, sin estado', () => {
    const jsonl = [
      JSON.stringify({
        type: 'user',
        message: { content: [{ type: 'tool_result', tool_use_id: 'toolu_1', content: 'ok' }] },
        toolUseResult: {
          status: 'completed',
          agentId: 'af9',
          agentType: 'Explore',
          totalDurationMs: 49_839,
          totalTokens: 107_973,
          totalToolUseCount: 16,
        },
      }),
      '{"a medio escribir", "totalTokens"',
    ].join('\n')
    const guardados = agentesDeJsonl(jsonl)
    expect(guardados.get('toolu_1')).toMatchObject({ estado: 'listo', usos: 16, agentId: 'af9' })
    const agentes = new Map([
      ['toolu_1', { ...base({ estado: 'listo', usos: 16 }), pasos: [{ accion: 'Buscó', objeto: 'x' }] }],
    ])
    const mensajes = mensajesDeHistorial(historial, carpeta, new Map(), agentes)
    const conAgente = mensajes.filter((x) => x.tipo === 'herramienta')
    expect(conAgente[0]).toMatchObject({
      agente: { estado: 'listo', usos: 16, pasos: [{ accion: 'Buscó' }] },
    })
    expect(conAgente[1]).toMatchObject({
      objeto: 'Uno sin resultado',
      agente: { id: 'toolu_2', estado: null, tipo: null },
    })
  })
})

describe('en la app, con el motor falso', () => {
  let raiz: string
  let alfa: string
  beforeEach(async () => {
    raiz = await mkdtemp(join(tmpdir(), 'iridium-agentes-'))
    alfa = join(raiz, 'Alfa')
    await mkdir(join(alfa, 'docs'), { recursive: true })
    await writeFile(join(alfa, 'docs', 'estado.md'), '# Estado\n\n## Preguntas abiertas\n(ninguna)\n')
  })
  afterEach(async () => {
    await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 })
  })

  it('la línea del subagente se pone al día en su lugar y queda así al reabrir', async () => {
    const cambios: CambioConversacion[] = []
    const c = new Conversaciones({
      motor: crearMotorFalso({ pasoMs: 5 }),
      registro: new ArchivoSesiones(join(raiz, 'datos', 'sesiones.json')),
      preguntas: leerPreguntasAbiertas,
      alCambio: (x) => cambios.push(x),
    })
    await c.seguir(alfa, { texto: 'Usá un subagente' })
    const fin = Date.now() + 3_000
    while (cambios.at(-1)?.ficha?.estado !== 'terminada') {
      if (Date.now() > fin) throw new Error('No terminó a tiempo')
      await new Promise((r) => setTimeout(r, 5))
    }
    const agentesVistos = (es: Entrada[]) =>
      es.flatMap((e) => (e.tipo === 'herramienta' && e.agente ? [{ ...e.agente, entrada: e.id }] : []))
    const vistos = cambios.flatMap((x) => agentesVistos(x.entradas))
    // Una sola entrada, que cambia: trabajando, con pasos y gasto, y al final terminada.
    expect(new Set(vistos.map((v) => v.entrada)).size).toBe(1)
    expect(vistos[0]).toMatchObject({ estado: 'trabajando', pasos: [] })
    expect(vistos.at(-1)).toMatchObject({
      estado: 'listo',
      usos: 2,
      tokens: 12_500,
      pasos: [{ accion: 'Leyó' }, { accion: 'Buscó' }],
    })
    const v = await c.abrir(alfa)
    expect(agentesVistos(v.entradas)[0]).toMatchObject({ estado: 'listo', tipo: 'Explore', usos: 2 })
  })
})
