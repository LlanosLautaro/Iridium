// T-277, D-358 (frente Preguntas): el evaluador aparte habla en la conversación con su propia burbuja. Iridium lo
// reconoce entre los subagentes por su pedido («Sos el evaluador…»), guarda lo primero que dijo y su respuesta (sin el
// marco que Claude Code le agrega para la IA) y los muestra en HTML, en vivo y al reabrir. Sin abrir Claude Code.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { SDKMessage, SessionMessage } from '@anthropic-ai/claude-agent-sdk'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  type AgenteTrabajo,
  cuantoDeAgente,
  esPedidoDeEvaluador,
  nombreDelEvaluador,
  pasosDeAgente,
} from '../src/compartido/agentes'
import type { CambioConversacion, Entrada } from '../src/compartido/puente'
import { agenteParaVer, Conversaciones } from '../src/main/app/conversacion'
import { leerPreguntasAbiertas } from '../src/main/app/proyectos'
import { ArchivoSesiones } from '../src/main/infra/sesiones'
import { crearMotorFalso } from '../src/main/motor/motor'
import { AgentesEnVivo, agentesDeJsonl, mensajesDeHistorial, mensajesDeIa } from '../src/main/motor/sdk'

const carpeta = 'C:/Alfa'
const PEDIDO = 'Sos el evaluador de una iteración que hizo otra IA: no la hiciste vos y no la defiendas. …'
const MARCO =
  '[Subagent hand-back] The text below is the final report of a subagent. The report follows:\n  Andan 3'

const lanzar = (prompt: string, id = 'toolu_1') => ({
  type: 'tool_use',
  id,
  name: 'Agent',
  input: { subagent_type: 'general-purpose', description: 'Comprobar la iteración', prompt },
})

describe('reconocer al evaluador', () => {
  it('por cómo empieza su pedido, con «Sos» o «Eres»', () => {
    expect(esPedidoDeEvaluador(PEDIDO)).toBe(true)
    expect(esPedidoDeEvaluador('  eres el evaluador de una iteración')).toBe(true)
    expect(esPedidoDeEvaluador('> Sos el evaluador de una iteración')).toBe(true)
    // Nombrarlo en el medio no alcanza: un subagente cualquiera no se vuelve evaluador.
    expect(esPedidoDeEvaluador('Revisá lo que dijo el evaluador')).toBe(false)
    expect(esPedidoDeEvaluador('Sos el evaluadorcito')).toBe(false)
    expect(esPedidoDeEvaluador(null)).toBe(false)
  })

  it('su nombre y lo que tardó y gastó, en palabras', () => {
    expect(nombreDelEvaluador({ de: 'Claude' })).toBe('Evaluador de Claude')
    expect(nombreDelEvaluador({ de: 'Codex' })).toBe('Evaluador de Codex')
    const a = { duracionMs: 180_000, tokens: 41_000 } as AgenteTrabajo
    expect(cuantoDeAgente(a)).toBe('3 min · 41 mil tokens')
    expect(cuantoDeAgente({ ...a, duracionMs: null, tokens: null })).toBe('')
  })

  it('la herramienta Agent con su pedido trae al evaluador; otro subagente, no', () => {
    const [ev] = mensajesDeIa([lanzar(PEDIDO)], carpeta, 1)
    expect(ev).toMatchObject({ agente: { evaluador: { de: 'Claude', dice: null, respuesta: null } } })
    const [otro] = mensajesDeIa([lanzar('Mirá docs/')], carpeta, 1)
    expect(otro?.tipo === 'herramienta' && otro.agente).not.toHaveProperty('evaluador')
  })
})

describe('en vivo', () => {
  it('guarda lo primero que dice y su respuesta limpia; lo que dice después no lo pisa', () => {
    const v = new AgentesEnVivo(carpeta)
    const [lanzado] = mensajesDeIa([lanzar(PEDIDO)], carpeta, 1)
    if (lanzado?.tipo !== 'herramienta' || !lanzado.agente) throw new Error('sin agente')
    v.lanzado(lanzado.agente)
    const m = (x: unknown) => v.mensaje(x as SDKMessage)
    const [primero] = m({
      type: 'assistant',
      parent_tool_use_id: 'toolu_1',
      message: {
        content: [
          { type: 'text', text: 'Abro la app y recorro los criterios.' },
          { type: 'tool_use', id: 'a', name: 'Bash', input: { description: 'Correr las pruebas' } },
        ],
      },
    })
    expect(primero?.evaluador?.dice).toBe('Abro la app y recorro los criterios.')
    // Lo que dice entre sus herramientas va en orden, como un paso más (T-281); no cuenta como herramienta.
    expect(primero?.pasos).toEqual([
      { accion: '', objeto: null, dice: 'Abro la app y recorro los criterios.' },
      { accion: 'Ejecutó', objeto: 'Correr las pruebas' },
    ])
    if (primero) expect(pasosDeAgente(primero)).toBe(1)
    const [segundo] = m({
      type: 'assistant',
      parent_tool_use_id: 'toolu_1',
      message: { content: [{ type: 'text', text: 'Ahora el criterio 2.' }] },
    })
    expect(segundo?.pasos.at(-1)).toEqual({ accion: '', objeto: null, dice: 'Ahora el criterio 2.' })
    const [fin] = m({
      type: 'user',
      parent_tool_use_id: null,
      message: {
        content: [{ type: 'tool_result', tool_use_id: 'toolu_1', content: [{ type: 'text', text: MARCO }] }],
      },
      tool_use_result: {
        status: 'completed',
        prompt: PEDIDO,
        content: [{ type: 'text', text: 'Andan **3 de 4**.\n\n- ✓ Uno\n- ✕ Dos' }],
        totalToolUseCount: 14,
        totalTokens: 41_000,
        totalDurationMs: 180_000,
      },
    })
    expect(fin?.evaluador).toEqual({
      de: 'Claude',
      dice: 'Abro la app y recorro los criterios.',
      respuesta: 'Andan **3 de 4**.\n\n- ✓ Uno\n- ✕ Dos',
    })
    expect(fin).toMatchObject({ estado: 'listo', usos: 14, tokens: 41_000 })
  })

  it('un subagente que no es el evaluador no guarda lo que dice ni su respuesta', () => {
    const v = new AgentesEnVivo(carpeta)
    const [lanzado] = mensajesDeIa([lanzar('Mirá docs/')], carpeta, 1)
    if (lanzado?.tipo !== 'herramienta' || !lanzado.agente) throw new Error('sin agente')
    v.lanzado(lanzado.agente)
    const [fin] = v.mensaje({
      type: 'user',
      parent_tool_use_id: null,
      message: { content: [{ type: 'tool_result', tool_use_id: 'toolu_1', content: 'ok' }] },
      tool_use_result: { status: 'completed', content: [{ type: 'text', text: 'Todo' }], totalTokens: 10 },
    } as unknown as SDKMessage)
    expect(fin).not.toHaveProperty('evaluador')
  })

  it('otro subagente no guarda lo que dice entre sus herramientas', () => {
    const v = new AgentesEnVivo(carpeta)
    const [lanzado] = mensajesDeIa([lanzar('Mirá docs/')], carpeta, 1)
    if (lanzado?.tipo !== 'herramienta' || !lanzado.agente) throw new Error('sin agente')
    v.lanzado(lanzado.agente)
    const [a] = v.mensaje({
      type: 'assistant',
      parent_tool_use_id: 'toolu_1',
      message: {
        content: [
          { type: 'text', text: 'Busco.' },
          { type: 'tool_use', id: 'a', name: 'Bash', input: { description: 'Buscar' } },
        ],
      },
    } as unknown as SDKMessage)
    expect(a?.pasos).toEqual([{ accion: 'Ejecutó', objeto: 'Buscar' }])
  })
})

describe('al reabrir una conversación', () => {
  it('el evaluador sale con su pedido y su respuesta guardados', () => {
    const jsonl = JSON.stringify({
      type: 'user',
      message: {
        content: [{ type: 'tool_result', tool_use_id: 'toolu_1', content: [{ type: 'text', text: MARCO }] }],
      },
      toolUseResult: {
        status: 'completed',
        prompt: PEDIDO,
        agentId: 'af9',
        content: [{ type: 'text', text: 'Andan 3 de 4.' }],
        totalDurationMs: 180_000,
        totalTokens: 41_000,
        totalToolUseCount: 14,
      },
    })
    const guardado = agentesDeJsonl(jsonl).get('toolu_1')
    expect(guardado?.evaluador).toEqual({ de: 'Claude', dice: null, respuesta: 'Andan 3 de 4.' })
    const historial = [
      { type: 'assistant', uuid: 'a1', parent_tool_use_id: null, message: { content: [lanzar(PEDIDO)] } },
    ] as unknown as SessionMessage[]
    // Si lo guardado no lo trae (una versión de Claude Code sin el pedido en el resultado), sale del pedido de la IA.
    const {
      evaluador: _,
      agentId: __,
      ...sinEvaluador
    } = guardado as AgenteTrabajo & { agentId: string | null }
    const sinMarca = new Map([['toolu_1', sinEvaluador as AgenteTrabajo]])
    const [m] = mensajesDeHistorial(historial, carpeta, new Map(), sinMarca)
    expect(m).toMatchObject({ agente: { evaluador: { de: 'Claude' }, usos: 14 } })
  })

  it('lo que dijo va en HTML, como el texto de la IA; otro subagente queda igual', () => {
    const html = (t: string) => `<p>${t}</p>`
    const a = {
      id: 'x',
      pasos: [
        { accion: '', objeto: null, dice: 'Abro' },
        { accion: 'Leyó', objeto: 'a.md' },
      ],
      evaluador: { de: 'Claude', dice: 'Abro', respuesta: 'Andan' },
    } as AgenteTrabajo
    const visto = agenteParaVer(a, html)
    expect(visto.evaluador).toEqual({
      de: 'Claude',
      dice: '<p>Abro</p>',
      respuesta: '<p>Andan</p>',
    })
    expect(visto.pasos).toEqual([
      { accion: '', objeto: null, dice: '<p>Abro</p>' },
      { accion: 'Leyó', objeto: 'a.md' },
    ])
    const otro = { id: 'y' } as AgenteTrabajo
    expect(agenteParaVer(otro, html)).toBe(otro)
  })
})

describe('en la app, con el motor falso', () => {
  let raiz: string
  let alfa: string
  beforeEach(async () => {
    raiz = await mkdtemp(join(tmpdir(), 'iridium-evaluador-'))
    alfa = join(raiz, 'Alfa')
    await mkdir(join(alfa, 'docs'), { recursive: true })
    await writeFile(join(alfa, 'docs', 'estado.md'), '# Estado\n\n## Preguntas abiertas\n(ninguna)\n')
  })
  afterEach(async () => {
    await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 })
  })

  it('la burbuja se pone al día en su lugar, con lo que dice y su respuesta en HTML, y queda así al reabrir', async () => {
    const cambios: CambioConversacion[] = []
    const c = new Conversaciones({
      motor: crearMotorFalso({ pasoMs: 5 }),
      registro: new ArchivoSesiones(join(raiz, 'datos', 'sesiones.json')),
      preguntas: leerPreguntasAbiertas,
      alCambio: (x) => cambios.push(x),
    })
    await c.seguir(alfa, { texto: 'Pasale los criterios al evaluador' })
    const fin = Date.now() + 3_000
    while (cambios.at(-1)?.ficha?.estado !== 'terminada') {
      if (Date.now() > fin) throw new Error('No terminó a tiempo')
      await new Promise((r) => setTimeout(r, 5))
    }
    const evaluadores = (es: Entrada[]) =>
      es.flatMap((e) =>
        e.tipo === 'herramienta' && e.agente?.evaluador ? [{ ...e.agente, entrada: e.id }] : [],
      )
    const vistos = cambios.flatMap((x) => evaluadores(x.entradas))
    expect(new Set(vistos.map((v) => v.entrada)).size).toBe(1)
    expect(vistos[0]).toMatchObject({ estado: 'trabajando', evaluador: { dice: null, respuesta: null } })
    const ultimo = vistos.at(-1)
    expect(ultimo).toMatchObject({ estado: 'listo', tokens: 41_000, duracionMs: 180_000 })
    expect(ultimo?.evaluador?.dice).toContain('<p>Abro la app')
    expect(ultimo?.evaluador?.respuesta).toContain('<strong>2 de 3</strong>')
    expect(ultimo?.evaluador?.respuesta).toContain('<li>✕ Con el teclado')
    const v = await c.abrir(alfa)
    expect(evaluadores(v.entradas)[0]?.evaluador?.respuesta).toContain('<strong>2 de 3</strong>')
  })
})
