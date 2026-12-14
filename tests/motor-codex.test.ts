// Frente OpenAI (OA-I1): la frontera con Codex contra un App Server simulado, y el repartidor entre Claude y Codex.
import { describe, expect, it } from 'vitest'
import {
  AVISO_PC_CODEX,
  crearMotorCodex,
  fallaDe,
  herramientasDe,
  INSTRUCCION_UTF8_CODEX,
  instruccionDeCodex,
  mensajesDeHilo,
  type TransporteCodex,
} from '../src/main/motor/codex'
import { crearMotorFalso, type EventoMotor } from '../src/main/motor/motor'
import { codexDesdeMotor, crearMotorRepartidor, deCodex } from '../src/main/motor/repartidor'

const CARPETA = 'D:\\Proyectos\\Alfa'

// biome-ignore lint/suspicious/noExplicitAny: el protocolo simulado es JSON suelto.
type Json = any

/** Un App Server de mentira: responde lo mínimo y anota lo que le pidieron. */
function servidor(opciones: { cuenta?: Json; turno?: 'ok' | 'falla' | 'esperar' } = {}) {
  const pedidos: { method: string; params: Json }[] = []
  let escuchar: (l: string) => void = () => {}
  let alCerrar: (m: string) => void = () => {}
  const mandar = (m: Json) => setTimeout(() => escuchar(JSON.stringify(m)), 1)
  const avisar = (method: string, params: Json) => mandar({ method, params })
  const terminarTurno = (status: string, error: Json = null) =>
    avisar('turn/completed', { threadId: 'h1', turn: { id: 't1', status, error, items: [] } })
  const transporte: TransporteCodex = {
    escribir(linea) {
      const m = JSON.parse(linea)
      if (m.id === undefined) return
      pedidos.push({ method: m.method, params: m.params })
      const r = (result: Json) => mandar({ id: m.id, result })
      switch (m.method) {
        case 'initialize':
          return r({ userAgent: 'prueba' })
        case 'account/read':
          return r({
            account: opciones.cuenta === undefined ? { type: 'chatgpt', planType: 'free' } : opciones.cuenta,
          })
        case 'model/list':
          return r({
            data: [
              {
                id: 'gpt-caro',
                displayName: 'GPT caro',
                description: 'El grande',
                supportedReasoningEfforts: [{ reasoningEffort: 'low' }, { reasoningEffort: 'high' }],
                defaultReasoningEffort: 'high',
                hidden: false,
                isDefault: false,
              },
              {
                id: 'gpt-mini',
                displayName: 'GPT mini',
                description: 'El barato',
                supportedReasoningEfforts: [{ reasoningEffort: 'minimal' }, { reasoningEffort: 'low' }],
                defaultReasoningEffort: 'low',
                hidden: false,
                isDefault: true,
              },
              {
                id: 'oculto',
                displayName: 'Oculto',
                description: '',
                supportedReasoningEfforts: [],
                hidden: true,
              },
            ],
          })
        case 'account/rateLimits/read':
          return r({
            rateLimits: { primary: { usedPercent: 4, resetsAt: 1_800_000_000 }, rateLimitReachedType: null },
          })
        case 'thread/start':
        case 'thread/resume':
          return r({ thread: { id: m.params.threadId ?? 'h1' } })
        case 'turn/start': {
          r({ turn: { id: 't1' } })
          setTimeout(() => {
            avisar('item/completed', {
              threadId: 'h1',
              item: { type: 'agentMessage', text: 'Voy a mirar.', phase: 'commentary' },
            })
            avisar('item/completed', {
              threadId: 'h1',
              item: {
                type: 'commandExecution',
                command: '"C:\\\\WINDOWS\\\\powershell.exe" -Command \'type docs\\estado.md\'',
              },
            })
            avisar('item/completed', {
              threadId: 'otro',
              item: { type: 'agentMessage', text: 'De otra conversación', phase: 'final_answer' },
            })
            avisar('thread/tokenUsage/updated', {
              threadId: 'h1',
              tokenUsage: { last: { inputTokens: 9000, outputTokens: 1000 }, modelContextWindow: 100_000 },
            })
            if (opciones.turno === 'esperar') return
            avisar('item/completed', {
              threadId: 'h1',
              item: { type: 'agentMessage', text: 'Listo.', phase: 'final_answer' },
            })
            if (opciones.turno === 'falla')
              terminarTurno('failed', { message: 'Sin uso', codexErrorInfo: 'usageLimitExceeded' })
            else terminarTurno('completed')
          }, 5)
          return
        }
        case 'turn/interrupt':
          r({})
          return terminarTurno('interrupted')
        case 'thread/list':
          return r({
            data: [
              { id: 'h1', updatedAt: 1_700_000_000, preview: 'Seguí con el proyecto' },
              { id: 'sub', parentThreadId: 'h1', updatedAt: 1 },
            ],
          })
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
  return { transporte, pedidos, caer: (m: string) => alCerrar(m) }
}

/** Abre una sesión, manda un mensaje y junta los eventos hasta que se cierra. */
async function unTurno(
  motor: ReturnType<typeof crearMotorCodex>,
  conversacion: string | null = null,
  accion?: (s: { detener(): Promise<void> }) => Promise<void>,
) {
  const eventos: EventoMotor[] = []
  let listo: () => void = () => {}
  const cerrada = new Promise<void>((r) => (listo = r))
  const sesion = motor.abrir(
    {
      carpeta: CARPETA,
      conversacion,
      instruccion: 'Trabajás desde Iridium.',
      ajuste: { modelo: null, esfuerzo: null },
      tono: null,
    },
    (e) => {
      eventos.push(e)
      if (e.tipo === 'cerrada') listo()
    },
  )
  expect(sesion.enviar('Seguí')).toBe(true)
  if (accion) {
    await new Promise((r) => setTimeout(r, 40))
    await accion(sesion)
  }
  await cerrada
  expect(sesion.enviar('Otra cosa')).toBe(false)
  return eventos
}

describe('Codex: la cuenta, sin gastar', () => {
  it('trae el plan, el uso y los modelos visibles con el prefijo de Codex y sus esfuerzos', async () => {
    const s = servidor()
    const motor = crearMotorCodex({
      transporte: () => s.transporte,
      plugins: ['C:\\iridium\\plugins\\iridium'],
    })
    const cuenta = await motor.cuenta()
    expect(cuenta?.plan).toBe('free')
    expect(cuenta?.uso).toEqual({ usado: 4, libera: 1_800_000_000_000, agotada: false })
    expect(cuenta?.modelos.map((m) => m.id)).toEqual(['codex:gpt-caro', 'codex:gpt-mini'])
    expect(cuenta?.modelos[1]).toMatchObject({
      motor: 'codex',
      esfuerzos: ['low'],
      esfuerzoPredeterminado: 'low',
    })
    // Las skills de Iridium se le ofrecen a Codex (S-10).
    const raices = s.pedidos.find((p) => p.method === 'skills/extraRoots/set')
    expect(raices?.params.extraRoots[0]).toMatch(/iridium[\\/]skills$/)
  })

  it('sin cuenta de ChatGPT (o con una clave de API) no suma nada', async () => {
    expect(
      await crearMotorCodex({ transporte: () => servidor({ cuenta: null }).transporte }).cuenta(),
    ).toBeNull()
    const conClave = servidor({ cuenta: { type: 'apiKey' } })
    expect(await crearMotorCodex({ transporte: () => conClave.transporte }).cuenta()).toBeNull()
  })
})

describe('Codex: una conversación', () => {
  it('abre en bypass con la instrucción de Iridium, usa el modelo de la cuenta con el menor esfuerzo y cuenta lo que hace', async () => {
    const s = servidor()
    const eventos = await unTurno(crearMotorCodex({ transporte: () => s.transporte }))
    const inicio = s.pedidos.find((p) => p.method === 'thread/start')?.params
    expect(inicio).toMatchObject({
      cwd: CARPETA,
      approvalPolicy: 'never',
      sandbox: 'danger-full-access',
      // Con la línea que evita que PowerShell rompa los acentos de los documentos (frente Demo, investigación).
      developerInstructions: `Trabajás desde Iridium. ${INSTRUCCION_UTF8_CODEX}`,
      model: 'gpt-mini',
    })
    expect(s.pedidos.find((p) => p.method === 'turn/start')?.params).toMatchObject({
      model: 'gpt-mini',
      effort: 'low',
    })
    expect(eventos[0]).toEqual({ tipo: 'conversacion', id: 'codex:h1' })
    const mensajes = eventos.flatMap((e) => (e.tipo === 'mensaje' ? [e.mensaje] : []))
    expect(mensajes).toEqual([
      expect.objectContaining({ tipo: 'ia', texto: 'Voy a mirar.' }),
      { tipo: 'herramienta', accion: 'Ejecutó', objeto: 'type docs\\estado.md', ahora: 'Leyendo' },
      expect.objectContaining({ tipo: 'ia', texto: 'Listo.', final: true }),
    ])
    expect(mensajes[0]).not.toHaveProperty('final')
    expect(eventos.find((e) => e.tipo === 'contexto')).toMatchObject({
      contexto: { porcentaje: 10, usados: 10_000, maximo: 100_000 },
    })
    expect(eventos.slice(-2)).toEqual([
      { tipo: 'turno', resultado: 'ok', motivo: null, sigue: false },
      { tipo: 'cerrada' },
    ])
  })

  it('la cuenta de tokens llega en vivo con cada pedido, antes de terminar el turno, y otra vez al final (T-270)', async () => {
    const s = servidor()
    const eventos = await unTurno(crearMotorCodex({ transporte: () => s.transporte }))
    const enVivo = eventos.findIndex((e) => e.tipo === 'contexto' && e.enVivo)
    const listo = eventos.findIndex((e) => e.tipo === 'mensaje' && e.mensaje.tipo === 'ia' && e.mensaje.final)
    expect(enVivo).toBeGreaterThan(-1)
    expect(enVivo).toBeLessThan(listo)
    expect(eventos[enVivo]).toMatchObject({ contexto: { usados: 10_000, maximo: 100_000 } })
    // El del final no es en vivo: la app lo guarda con la conversación.
    const final = eventos.findLast((e) => e.tipo === 'contexto')
    expect(final).toMatchObject({ contexto: { usados: 10_000 } })
    expect(final).not.toHaveProperty('enVivo')
  })

  it('suma las instrucciones globales del usuario a la de Iridium, al empezar y al retomar (D-263)', async () => {
    const s = servidor()
    const motor = crearMotorCodex({
      transporte: () => s.transporte,
      instruccionesUsuario: async () => '﻿# Instrucciones globales\n- Hablame en español.\n',
    })
    await unTurno(motor)
    await unTurno(motor, 'codex:h1')
    for (const metodo of ['thread/start', 'thread/resume']) {
      const instruccion = s.pedidos.find((p) => p.method === metodo)?.params.developerInstructions
      expect(instruccion).toBe(
        `Trabajás desde Iridium. ${INSTRUCCION_UTF8_CODEX}\n\nLas instrucciones del usuario para cualquier proyecto:\n\n# Instrucciones globales\n- Hablame en español.`,
      )
    }
  })

  it('sin instrucciones globales (o si no se pueden leer), solo la de Iridium', async () => {
    expect(instruccionDeCodex('Trabajás desde Iridium.', null)).toBe(
      `Trabajás desde Iridium. ${INSTRUCCION_UTF8_CODEX}`,
    )
    expect(instruccionDeCodex('Trabajás desde Iridium.', '  \n')).toBe(
      `Trabajás desde Iridium. ${INSTRUCCION_UTF8_CODEX}`,
    )
    const s = servidor()
    await unTurno(
      crearMotorCodex({
        transporte: () => s.transporte,
        instruccionesUsuario: () => Promise.reject(new Error('no')),
      }),
    )
    expect(s.pedidos.find((p) => p.method === 'thread/start')?.params.developerInstructions).toBe(
      `Trabajás desde Iridium. ${INSTRUCCION_UTF8_CODEX}`,
    )
  })

  it('retoma la conversación de Codex con su id sin el prefijo', async () => {
    const s = servidor()
    await unTurno(crearMotorCodex({ transporte: () => s.transporte }), 'codex:h1')
    expect(s.pedidos.find((p) => p.method === 'thread/resume')?.params.threadId).toBe('h1')
    expect(s.pedidos.some((p) => p.method === 'thread/start')).toBe(false)
  })

  it('Detener corta el turno y termina como «detenida»', async () => {
    const s = servidor({ turno: 'esperar' })
    const eventos = await unTurno(crearMotorCodex({ transporte: () => s.transporte }), null, async (x) => {
      while (!s.pedidos.some((p) => p.method === 'turn/start')) await new Promise((r) => setTimeout(r, 5))
      await new Promise((r) => setTimeout(r, 30))
      await x.detener()
    })
    expect(s.pedidos.find((p) => p.method === 'turn/interrupt')?.params).toEqual({
      threadId: 'h1',
      turnId: 't1',
    })
    expect(eventos.find((e) => e.tipo === 'turno')).toMatchObject({ resultado: 'detenida' })
  })

  it('Detener mientras arranca también frena, sin empezar el turno', async () => {
    const s = servidor({ turno: 'esperar' })
    const motor = crearMotorCodex({ transporte: () => s.transporte })
    const eventos: EventoMotor[] = []
    await new Promise<void>((listo) => {
      const sesion = motor.abrir(
        {
          carpeta: CARPETA,
          conversacion: null,
          instruccion: '',
          ajuste: { modelo: null, esfuerzo: null },
          tono: null,
        },
        (e) => {
          eventos.push(e)
          if (e.tipo === 'cerrada') listo()
        },
      )
      sesion.enviar('Seguí')
      void sesion.detener()
    })
    expect(eventos.find((e) => e.tipo === 'turno')).toMatchObject({ resultado: 'detenida' })
    expect(s.pedidos.some((p) => p.method === 'turn/start')).toBe(false)
  })

  it('el uso agotado llega como tal (F-5)', async () => {
    const s = servidor({ turno: 'falla' })
    const eventos = await unTurno(crearMotorCodex({ transporte: () => s.transporte }))
    expect(eventos.find((e) => e.tipo === 'turno')).toMatchObject({
      resultado: 'error',
      motivo: 'Sin uso',
      falla: { tipo: 'uso-agotado' },
    })
  })

  it('si Codex se cae a mitad del turno, termina con error y la próxima vez arranca otro', async () => {
    let s = servidor({ turno: 'esperar' })
    const motor = crearMotorCodex({ transporte: () => s.transporte })
    const eventos = await unTurno(motor, null, async () => s.caer('Codex terminó'))
    expect(eventos.find((e) => e.tipo === 'turno')).toMatchObject({
      resultado: 'error',
      motivo: 'Codex terminó',
    })
    s = servidor()
    expect((await motor.cuenta())?.plan).toBe('free')
  })
})

describe('Codex: lo guardado', () => {
  it('lista las conversaciones de la carpeta (sin las de subagentes) con su prefijo', async () => {
    const s = servidor()
    const lista = await crearMotorCodex({ transporte: () => s.transporte }).conversaciones(CARPETA)
    expect(lista).toEqual([
      { id: 'codex:h1', modificada: 1_700_000_000_000, titulo: 'Seguí con el proyecto' },
    ])
    // La letra del disco se escribe de las dos formas.
    expect(s.pedidos.find((p) => p.method === 'thread/list')?.params.cwd).toEqual([
      CARPETA,
      'd:\\Proyectos\\Alfa',
    ])
  })

  it('lee una conversación: el usuario con sus fotos, lo que dijo en el camino, las herramientas y la respuesta', () => {
    const hilo = {
      turns: [
        {
          startedAt: 100,
          status: 'completed',
          items: [
            {
              type: 'userMessage',
              content: [
                { type: 'image', url: 'data:image/png;base64,AAA' },
                { type: 'text', text: 'Mirá esto' },
              ],
            },
            { type: 'agentMessage', text: 'Miro.', phase: null },
            {
              type: 'fileChange',
              changes: [
                { path: `${CARPETA}\\docs\\estado.md`, kind: { type: 'update' } },
                { path: `${CARPETA}\\nuevo.md`, kind: { type: 'add' } },
              ],
            },
            { type: 'agentMessage', text: 'Hecho.', phase: null },
          ],
        },
        {
          startedAt: 200,
          status: 'interrupted',
          items: [{ type: 'userMessage', content: [{ type: 'text', text: 'Otra' }] }],
        },
      ],
    }
    expect(mensajesDeHilo(hilo, CARPETA)).toEqual([
      { tipo: 'usuario', texto: 'Mirá esto', cuando: 100_000, fotos: [{ medio: 'image/png', datos: 'AAA' }] },
      { tipo: 'ia', texto: 'Miro.', cuando: 100_000 },
      { tipo: 'herramienta', accion: 'Editó', objeto: 'docs/estado.md', ahora: 'Editando la documentación' },
      { tipo: 'herramienta', accion: 'Escribió', objeto: 'nuevo.md', ahora: 'Editando la documentación' },
      { tipo: 'ia', texto: 'Hecho.', cuando: 100_000, final: true },
      { tipo: 'usuario', texto: 'Otra', cuando: 200_000 },
      { tipo: 'detenida' },
    ])
  })

  it('las herramientas y las fallas en palabras de Iridium', () => {
    expect(herramientasDe({ type: 'mcpToolCall', server: 'pc', tool: 'Screenshot' }, CARPETA)).toEqual([
      { tipo: 'herramienta', accion: 'Usó', objeto: 'pc · Screenshot', ahora: 'Usando la PC' },
    ])
    expect(herramientasDe({ type: 'reasoning' }, CARPETA)).toEqual([])
    expect(fallaDe({ codexErrorInfo: { httpConnectionFailed: { httpStatusCode: null } } })).toEqual({
      tipo: 'sin-conexion',
    })
    expect(fallaDe({ codexErrorInfo: 'unauthorized' })).toEqual({ tipo: 'sin-sesion' })
    expect(fallaDe(null)).toEqual({ tipo: 'falla' })
  })
})

describe('El repartidor entre Claude y Codex (D-241)', () => {
  const MODELO = {
    id: 'codex:gpt-mini',
    nombre: 'GPT mini',
    descripcion: '',
    esfuerzos: [],
    modeloReal: 'gpt-mini',
    esfuerzoPredeterminado: null,
    motor: 'codex' as const,
  }

  it('una conversación sigue con su IA; una nueva va con la del modelo elegido', () => {
    expect(deCodex({ conversacion: 'codex:h1', ajuste: { modelo: 'opus', esfuerzo: null } })).toBe(true)
    expect(deCodex({ conversacion: 'abc', ajuste: { modelo: 'codex:gpt-mini', esfuerzo: null } })).toBe(false)
    expect(deCodex({ conversacion: null, ajuste: { modelo: 'codex:gpt-mini', esfuerzo: null } })).toBe(true)
    expect(deCodex({ conversacion: null, ajuste: { modelo: null, esfuerzo: null } })).toBe(false)
  })

  it('suma los modelos y la cuenta de Codex, junta las conversaciones y lee cada una de su IA', async () => {
    const claude = crearMotorFalso({ pasoMs: 1 })
    const motor = crearMotorRepartidor(claude, codexDesdeMotor(crearMotorFalso({ pasoMs: 1 }), [MODELO]))
    const v = await motor.verificar()
    expect(v.estado.tipo === 'listo' && v.estado.modelos.at(-1)?.id).toBe('codex:gpt-mini')
    expect(v.estado.tipo === 'listo' && v.estado.codex?.plan).toBe('free')

    const abrirYMandar = (ajuste: { modelo: string | null; esfuerzo: null }) =>
      new Promise<string>((listo) => {
        let id = ''
        const s = motor.abrir(
          { carpeta: CARPETA, conversacion: null, instruccion: '', ajuste, tono: null },
          (e) => {
            if (e.tipo === 'conversacion') id = e.id
            if (e.tipo === 'cerrada') listo(id)
          },
        )
        s.enviar('Hola')
      })
    const deClaude = await abrirYMandar({ modelo: null, esfuerzo: null })
    const deCodexId = await abrirYMandar({ modelo: 'codex:gpt-mini', esfuerzo: null })
    expect(deClaude.startsWith('codex:')).toBe(false)
    expect(deCodexId.startsWith('codex:')).toBe(true)
    const lista = await motor.conversaciones(CARPETA)
    expect(lista.map((c) => c.id).sort()).toEqual([deClaude, deCodexId].sort())
    expect((await motor.mensajes(CARPETA, deCodexId))[0]).toMatchObject({ tipo: 'usuario', texto: 'Hola' })
    expect(await motor.contexto(CARPETA, deCodexId)).toBeNull()
  })

  it('sin Codex, lo de Claude va a Claude tal cual (lo que quedó de Codex, en oa4-codex-calidad)', async () => {
    const claude = crearMotorFalso()
    const motor = crearMotorRepartidor(claude, null)
    expect(motor.capacidades()).toEqual(claude.capacidades())
    expect(motor.verificar).toBe(claude.verificar)
    expect(motor.conversaciones).toBe(claude.conversaciones)
  })
})

describe('Codex: lo que Claude recibe y Codex no (T-176)', () => {
  /** Una conversación en una carpeta, hasta que se cierra. */
  async function turnoEn(motor: ReturnType<typeof crearMotorCodex>, carpeta: string, pcPrendida = false) {
    let listo: () => void = () => {}
    const cerrada = new Promise<void>((r) => (listo = r))
    const sesion = motor.abrir(
      {
        carpeta,
        conversacion: null,
        instruccion: 'Trabajás desde Iridium.',
        ajuste: { modelo: null, esfuerzo: null },
        tono: null,
        pcPrendida,
      },
      (e) => {
        if (e.tipo === 'cerrada') listo()
      },
    )
    sesion.enviar('Seguí')
    await cerrada
  }

  it('con «Usar la PC» prendido, Codex recibe el aviso de los atajos de Windows en español, como Claude', async () => {
    expect(instruccionDeCodex('Trabajás desde Iridium.', null, true)).toBe(
      `Trabajás desde Iridium. ${INSTRUCCION_UTF8_CODEX} ${AVISO_PC_CODEX}`,
    )
    const s = servidor()
    const motor = crearMotorCodex({ transporte: () => s.transporte })
    await turnoEn(motor, CARPETA, true)
    await turnoEn(motor, CARPETA, false)
    const instrucciones = s.pedidos
      .filter((p) => p.method === 'thread/start')
      .map((p) => p.params.developerInstructions)
    expect(instrucciones[0]).toContain('Ctrl+E selecciona todo')
    expect(instrucciones[1]).not.toContain('Ctrl+E')
  })

  it('suma las skills propias del usuario y, en una conexión aparte, las del proyecto, sin que lleguen a otro', async () => {
    const servidores: ReturnType<typeof servidor>[] = []
    const motor = crearMotorCodex({
      transporte: () => {
        const s = servidor()
        servidores.push(s)
        return s.transporte
      },
      plugins: ['C:\\iridium\\plugins\\iridium'],
      skillsPropias: async () => ['C:\\Users\\u\\.claude\\skills\\mia'],
      skillsDelProyecto: async (c) => (c === CARPETA ? `${CARPETA}\\.claude\\skills` : null),
    })
    const n = (i: number) => servidores[i] as ReturnType<typeof servidor>
    const raicesDe = (s: ReturnType<typeof servidor>) =>
      s.pedidos.filter((p) => p.method === 'skills/extraRoots/set').map((p) => p.params.extraRoots)

    await turnoEn(motor, 'D:\\Proyectos\\Beta')
    expect(servidores).toHaveLength(1)
    // La general: las de Iridium al conectar y las propias al empezar la conversación.
    expect(raicesDe(n(0)).at(-1)).toEqual([
      'C:\\iridium\\plugins\\iridium\\skills',
      'C:\\Users\\u\\.claude\\skills\\mia',
    ])

    await turnoEn(motor, CARPETA)
    await turnoEn(motor, CARPETA)
    // Alfa tiene skills propias: va en su conexión, una sola para sus conversaciones, con las suyas.
    expect(servidores).toHaveLength(2)
    expect(raicesDe(n(1))).toEqual([
      [
        'C:\\iridium\\plugins\\iridium\\skills',
        'C:\\Users\\u\\.claude\\skills\\mia',
        `${CARPETA}\\.claude\\skills`,
      ],
    ])
    expect(n(1).pedidos.filter((p) => p.method === 'thread/start')).toHaveLength(2)
    // La general nunca recibió las de Alfa.
    expect(raicesDe(n(0)).flat()).not.toContain(`${CARPETA}\\.claude\\skills`)
    motor.cerrar()
  })

  it('si leer las skills falla, la conversación sigue con las de Iridium', async () => {
    const s = servidor()
    const motor = crearMotorCodex({
      transporte: () => s.transporte,
      plugins: ['C:\\iridium\\plugins\\iridium'],
      skillsPropias: () => Promise.reject(new Error('no')),
      skillsDelProyecto: () => Promise.reject(new Error('no')),
    })
    await turnoEn(motor, CARPETA)
    expect(s.pedidos.some((p) => p.method === 'thread/start')).toBe(true)
    const raices = s.pedidos.filter((p) => p.method === 'skills/extraRoots/set')
    expect(raices).toHaveLength(1)
  })
})
