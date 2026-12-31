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
  gastoConVueltas,
  lineaDeAgente,
  MAX_PASOS_AGENTE,
  nombreDelEvaluador,
  pasosDeAgente,
  sumarPasos,
} from '../src/compartido/agentes'
import type { CambioConversacion, Entrada } from '../src/compartido/puente'
import { agenteParaVer, Conversaciones } from '../src/main/app/conversacion'
import { leerPreguntasAbiertas } from '../src/main/app/proyectos'
import { ArchivoSesiones } from '../src/main/infra/sesiones'
import { crearMotorFalso } from '../src/main/motor/motor'
import {
  AgentesEnVivo,
  agentesDeJsonl,
  conLoQueHizo,
  crearMotorSdk,
  mensajesDeHistorial,
  mensajesDeIa,
} from '../src/main/motor/sdk'
import {
  avisa,
  escribio,
  guardarMuestra,
  jsonl,
  lanza,
  RESPUESTA_1,
  RESPUESTA_2,
  resultado,
  SESION,
  textoDelAviso,
  vuelveALlamar,
} from './muestras/agentes-de-fondo'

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
      vueltas: ___,
      ...sinEvaluador
    } = guardado as NonNullable<typeof guardado>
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

// T-405: lo que Claude Code guarda de uno de fondo, leído de punta a punta con el lector de verdad.
describe('uno que trabajó de fondo, al reabrir', () => {
  let raiz: string
  const antes = process.env.CLAUDE_CONFIG_DIR
  beforeEach(async () => {
    raiz = await mkdtemp(join(tmpdir(), 'iridium-fondo-'))
    process.env.CLAUDE_CONFIG_DIR = raiz
  })
  afterEach(async () => {
    if (antes === undefined) delete process.env.CLAUDE_CONFIG_DIR
    else process.env.CLAUDE_CONFIG_DIR = antes
    await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 })
  })

  it('trae lo que hizo en sus dos vueltas, sus respuestas y lo que gastó; el cortado y el vacío no dicen que terminaron', async () => {
    const proyecto = join(raiz, 'Alfa')
    await mkdir(proyecto)
    await guardarMuestra(raiz, proyecto)
    const mensajes = await crearMotorSdk().mensajes(proyecto, SESION)
    const [ev, otro, corto, vacio] = mensajes.flatMap((m) =>
      m.tipo === 'herramienta' && m.agente ? [m.agente] : [],
    )
    expect(ev).toEqual({
      id: 'toolu_ev',
      tipo: 'general-purpose',
      estado: 'listo',
      usos: 2,
      tokens: 41_000,
      duracionMs: 138_000,
      pasos: [
        { accion: '', objeto: null, dice: 'Abro la app y recorro los criterios.' },
        { accion: 'Ejecutó', objeto: 'Correr las pruebas' },
        { accion: '', objeto: null, dice: RESPUESTA_1, respuesta: true },
        { accion: '', objeto: null, dice: 'Miro de nuevo el que falló.' },
        { accion: 'Ejecutó', objeto: 'Correr la que falló' },
        { accion: '', objeto: null, dice: RESPUESTA_2 },
      ],
      evaluador: { de: 'Claude', dice: 'Abro la app y recorro los criterios.', respuesta: RESPUESTA_2 },
    })
    expect(otro && lineaDeAgente(otro)).toBe('Terminó en 45 s · 2 pasos · 13 mil tokens')
    expect(otro?.pasos).toEqual([
      { accion: 'Leyó', objeto: 'docs/estado.md' },
      { accion: 'Buscó', objeto: 'galería' },
    ])
    expect(corto && lineaDeAgente(corto)).toBe('No se sabe si terminó · 1 paso')
    expect(vacio).toMatchObject({ estado: null, pasos: [], evaluador: { dice: null, respuesta: null } })
    // El aviso no aparece como un mensaje del usuario.
    expect(mensajes.filter((m) => m.tipo === 'usuario')).toHaveLength(1)
  })
})

describe('el aviso de que terminó uno de fondo', () => {
  const ev = (...ls: Parameters<typeof jsonl>[0][]) =>
    agentesDeJsonl(jsonl([...lanza(0, 'toolu_ev', 'aev', 'Evaluador', PEDIDO), ...ls.flat()])).get('toolu_ev')
  const bien = {
    agentId: 'aev',
    herramienta: 'toolu_ev',
    respuesta: 'Andan 3',
    gasto: [10, 4, 50_000] as const,
  }
  const aviso = { ...bien, gasto: [...bien.gasto] as [number, number, number] }

  it('vale como mensaje, como adjunto o solo en la cola, y repetido cuenta una vez', () => {
    for (const como of ['mensaje', 'adjunto', 'cola'] as const) {
      const a = ev(avisa(60, aviso, como))
      expect(a).toMatchObject({
        estado: 'listo',
        usos: 4,
        duracionMs: 50_000,
        evaluador: { respuesta: 'Andan 3' },
      })
      expect(a?.vueltas).toHaveLength(1)
      expect(a).not.toHaveProperty('sinFinal')
    }
  })

  it('el que se detuvo o falló lo dice, aunque el aviso no traiga su herramienta', () => {
    expect(ev(avisa(60, { agentId: 'aev', estado: 'stopped' }))).toMatchObject({ estado: 'detenido' })
    expect(ev(avisa(60, { agentId: 'aev', estado: 'killed' }))).toMatchObject({ estado: 'detenido' })
    expect(ev(avisa(60, { agentId: 'aev', estado: 'failed' }))).toMatchObject({ estado: 'fallo' })
  })

  it('una respuesta que nombra las marcas del aviso queda entera y no lo confunde', () => {
    const respuesta = 'Mira <status>failed</status>, </result> y &lt;b&gt;.'
    expect(ev(avisa(60, { ...aviso, respuesta }))).toMatchObject({
      estado: 'listo',
      evaluador: { respuesta },
    })
  })

  it('un aviso pegado por el usuario en un mensaje no cuenta', () => {
    expect(ev([escribio(60, textoDelAviso(aviso))])).toMatchObject({ estado: null, sinFinal: true })
  })

  it('vuelto a llamar y cortado: la primera respuesta queda y no se sabe si terminó', () => {
    const a = ev(avisa(60, aviso), vuelveALlamar(100, 'toolu_msg', 'aev'))
    if (!a) throw new Error('sin agente')
    const visto = conLoQueHizo(a, [], carpeta)
    expect(visto).toMatchObject({
      estado: null,
      sinFinal: true,
      pasos: [{ dice: 'Andan 3', respuesta: true }],
      evaluador: { respuesta: null },
    })
  })

  it('uno que no era de fondo y la IA volvió a llamar también suma su segunda vuelta', () => {
    const a = agentesDeJsonl(
      jsonl([
        resultado(100, 'toolu_1', {
          status: 'completed',
          prompt: PEDIDO,
          agentId: 'a1',
          content: [{ type: 'text', text: 'Andan 2' }],
          totalToolUseCount: 5,
          totalTokens: 100,
          totalDurationMs: 90_000,
        }),
        ...vuelveALlamar(200, 'toolu_msg', 'a1'),
        ...avisa(230, {
          agentId: 'a1',
          herramienta: 'toolu_msg',
          respuesta: 'Andan 3',
          gasto: [150, 2, 28_000],
        }),
      ]),
    ).get('toolu_1')
    expect(a).toMatchObject({ estado: 'listo', usos: 7, tokens: 150, duracionMs: 118_000 })
    expect(a?.vueltas.map((v) => v.respuesta)).toEqual(['Andan 2', 'Andan 3'])
  })

  it('el gasto de la segunda vuelta que ya trae lo de la primera no se suma dos veces', () => {
    const antes = { usos: 40, tokens: 209, duracionMs: 262_000, cuando: 0 }
    const deTodo = { usos: 46, tokens: 245, duracionMs: 364_000 }
    expect(gastoConVueltas(antes, deTodo, 101_000)).toEqual(deTodo)
    // Más corta que lo que pasó desde la anterior: es solo de esta vuelta.
    expect(gastoConVueltas(antes, { usos: 60, tokens: 245, duracionMs: 300_000 }, 400_000)).toEqual({
      usos: 100,
      tokens: 245,
      duracionMs: 562_000,
    })
  })

  it('con muchos pasos en la segunda vuelta, la respuesta de la primera no se descarta', () => {
    const cierre = { accion: '', objeto: null, dice: 'Andan 2', respuesta: true as const }
    let a = { id: 'x', pasos: [{ accion: 'Leyó', objeto: 'a.md' }, cierre] } as unknown as AgenteTrabajo
    for (let i = 0; i < MAX_PASOS_AGENTE + 5; i++) a = sumarPasos(a, [{ accion: 'Leyó', objeto: `${i}.md` }])
    expect(a.pasos[0]).toEqual(cierre)
    expect(a.pasos).toHaveLength(MAX_PASOS_AGENTE + 1)
    expect(a.pasosOcultos).toBe(6)
  })
})

describe('uno de fondo, en vivo', () => {
  // Los mensajes, con la forma de los que mandó el Claude Code de verdad (E-168).
  const arranca = (herramienta: string) => ({
    type: 'system',
    subtype: 'task_started',
    task_id: 'aev',
    tool_use_id: herramienta,
    task_type: 'local_agent',
    is_backgrounded: true,
  })
  const dice = (...content: unknown[]) => ({
    type: 'assistant',
    parent_tool_use_id: 'toolu_1',
    message: { content },
  })
  const termina = (
    herramienta: string,
    summary: string,
    usage: [number, number, number],
    status = 'completed',
  ) => ({
    type: 'system',
    subtype: 'task_notification',
    task_id: 'aev',
    tool_use_id: herramienta,
    status,
    summary,
    summary_is_report: true,
    usage: { total_tokens: usage[0], tool_uses: usage[1], duration_ms: usage[2] },
  })
  const comando = { type: 'tool_use', id: 'a', name: 'Bash', input: { description: 'Correr las pruebas' } }
  const seguir = () => {
    let reloj = 0
    const v = new AgentesEnVivo(carpeta, () => reloj)
    const m = (s: number, x: unknown) => {
      reloj = s * 1000
      return v.mensaje(x as SDKMessage).at(-1)
    }
    return { v, m }
  }
  const lanzado = () => {
    const [x] = mensajesDeIa([lanzar(PEDIDO)], carpeta, 1)
    if (x?.tipo !== 'herramienta' || !x.agente) throw new Error('sin agente')
    return x.agente
  }

  it('al terminar, su respuesta queda en su burbuja; en la segunda vuelta, la primera sigue ahí', () => {
    const { v, m } = seguir()
    v.lanzado(lanzado())
    m(0, arranca('toolu_1'))
    m(1, dice(comando))
    m(9, dice({ type: 'text', text: 'Andan 2 de 3.' }))
    expect(m(10, termina('toolu_1', 'Andan 2 de 3.', [30, 1, 10_000]))).toMatchObject({
      estado: 'listo',
      evaluador: { respuesta: 'Andan 2 de 3.' },
    })
    expect(m(50, arranca('toolu_msg'))).toMatchObject({
      estado: 'trabajando',
      evaluador: { respuesta: null },
      pasos: [{ accion: 'Ejecutó' }, { dice: 'Andan 2 de 3.', respuesta: true }],
    })
    m(51, dice(comando))
    m(59, dice({ type: 'text', text: 'Andan los 3.' }))
    expect(m(60, termina('toolu_msg', 'Andan los 3.', [40, 1, 10_000]))).toMatchObject({
      id: 'toolu_1',
      estado: 'listo',
      usos: 2,
      tokens: 40,
      duracionMs: 20_000,
      evaluador: { respuesta: 'Andan los 3.' },
      pasos: [{}, { respuesta: true }, { accion: 'Ejecutó' }, {}],
    })
  })

  it('si lo que dijo no llegó, vale el informe del aviso; el que se detuvo no lleva respuesta', () => {
    const uno = seguir()
    uno.v.lanzado(lanzado())
    uno.m(0, arranca('toolu_1'))
    expect(uno.m(1, termina('toolu_1', 'Andan 3.', [1, 1, 1]))?.evaluador?.respuesta).toBe('Andan 3.')
    const dos = seguir()
    dos.v.lanzado(lanzado())
    dos.m(0, arranca('toolu_1'))
    expect(dos.m(1, termina('toolu_1', 'Voy a mirar', [1, 1, 1], 'stopped'))).toMatchObject({
      estado: 'detenido',
      evaluador: { respuesta: null },
    })
  })

  it('uno de un turno anterior, que esta sesión no lanzó, sigue en su burbuja con lo que ya tenía', () => {
    const { v, m } = seguir()
    const aviso = arranca('toolu_msg') as unknown as SDKMessage
    expect(v.desconocido(aviso)).toBe(true)
    const guardado = agentesDeJsonl(
      jsonl([
        ...lanza(0, 'toolu_1', 'aev', 'Evaluador', PEDIDO),
        ...avisa(60, {
          agentId: 'aev',
          herramienta: 'toolu_1',
          respuesta: 'Andan 2',
          gasto: [10, 4, 50_000],
        }),
      ]),
    )
    v.recordar(guardado.values())
    expect(v.desconocido(aviso)).toBe(false)
    expect(m(0, arranca('toolu_msg'))).toMatchObject({
      id: 'toolu_1',
      estado: 'trabajando',
      pasos: [{ dice: 'Andan 2', respuesta: true }],
    })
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
