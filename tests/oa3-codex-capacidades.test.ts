// OA-I3 (frente OpenAI, D-245): con Codex no hay comandos con «/»; su uso se pone al día al terminar cada turno; sus
// conectores aparecen en Capacidades, se conectan en el navegador y se apagan solo en Iridium; la PC y el navegador de
// Codex siguen los interruptores de Iridium; e iniciar sesión con ChatGPT desde Iridium. Contra un App Server simulado
// y con el Codex falso detrás del repartidor.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { deDonde, estadoEnPalabras, nombreVisible } from '../src/compartido/capacidades'
import type { ModeloIa } from '../src/compartido/puente'
import { Conversaciones } from '../src/main/app/conversacion'
import { leerPreguntasAbiertas } from '../src/main/app/proyectos'
import type { FinDeTrabajo } from '../src/main/core/sonido'
import { ArchivoSesiones } from '../src/main/infra/sesiones'
import {
  conectorDeCodex,
  configDeSesion,
  crearMotorCodex,
  PLUGINS_NAVEGADOR_CODEX,
  PLUGINS_PC_CODEX,
  type TransporteCodex,
} from '../src/main/motor/codex'
import { crearMotorFalso, type OpcionesSesion } from '../src/main/motor/motor'
import { codexDesdeMotor, crearMotorRepartidor } from '../src/main/motor/repartidor'

// biome-ignore lint/suspicious/noExplicitAny: el protocolo simulado es JSON suelto.
type Json = any

const CARPETA = 'D:\\Proyectos\\Alfa'

/** Un App Server de mentira con conectores, inicio de sesión y lo que pide `thread/start`. */
function servidor(opciones: { login?: 'ok' | 'falla' | 'nunca'; cuenta?: Json } = {}) {
  const pedidos: { method: string; params: Json }[] = []
  let escuchar: (l: string) => void = () => {}
  let alCerrar: (m: string) => void = () => {}
  const mandar = (m: Json) => setTimeout(() => escuchar(JSON.stringify(m)), 1)
  const avisar = (method: string, params: Json) => mandar({ method, params })
  const transporte: TransporteCodex = {
    escribir(linea) {
      const m = JSON.parse(linea)
      if (m.id === undefined) return
      pedidos.push({ method: m.method, params: m.params })
      const r = (result: Json) => mandar({ id: m.id, result })
      switch (m.method) {
        case 'account/read':
          return r({ account: opciones.cuenta === undefined ? null : opciones.cuenta })
        case 'mcpServerStatus/list':
          // Dos páginas, para ver que se piden todas.
          if (!m.params.cursor)
            return r({
              data: [
                {
                  name: 'figma',
                  authStatus: 'notLoggedIn',
                  runtimeStatus: null,
                  pluginId: null,
                  toolsError: null,
                },
                {
                  name: 'cua_repl',
                  authStatus: 'unsupported',
                  runtimeStatus: null,
                  pluginId: 'unified-computer-use@openai-bundled',
                  toolsError: null,
                },
              ],
              nextCursor: 'p2',
            })
          return r({
            data: [
              {
                name: 'chrome-devtools',
                authStatus: 'unsupported',
                runtimeStatus: null,
                pluginId: null,
                toolsError: null,
              },
              {
                name: 'roto',
                authStatus: 'unsupported',
                runtimeStatus: null,
                pluginId: null,
                toolsError: 'no arranca',
              },
            ],
            nextCursor: null,
          })
        case 'mcpServer/oauth/login':
          r({ authorizationUrl: 'https://figma.example/login', loginId: 'm1' })
          setTimeout(
            () => avisar('mcpServer/oauthLogin/completed', { name: 'figma', loginId: 'm1', success: true }),
            20,
          )
          return
        case 'account/login/start':
          r({ type: 'chatgpt', loginId: 'l1', authUrl: 'https://auth.openai.example/login' })
          if (opciones.login === 'nunca') return
          setTimeout(
            () =>
              avisar('account/login/completed', {
                loginId: 'l1',
                success: opciones.login !== 'falla',
                error: null,
              }),
            20,
          )
          return
        case 'thread/start':
          return r({ thread: { id: 'h1' } })
        case 'turn/start':
          r({ turn: { id: 't1' } })
          setTimeout(
            () =>
              avisar('turn/completed', {
                threadId: 'h1',
                turn: { id: 't1', status: 'completed', items: [] },
              }),
            5,
          )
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

describe('la PC, el navegador y los conectores de Codex, solo en Iridium (D-245)', () => {
  it('con todo apagado, la PC y el navegador de Codex no cargan; los conectores de Claude no cuentan', () => {
    const config = configDeSesion({ apagados: ['codex:figma', 'plugin:design:figma'], navegador: false })
    expect(Object.keys(config.plugins).sort()).toEqual(
      [...PLUGINS_PC_CODEX, ...PLUGINS_NAVEGADOR_CODEX].sort(),
    )
    expect(config.plugins['computer-use@openai-bundled']).toEqual({ enabled: false })
    expect(config.mcp_servers).toEqual({ figma: { enabled: false } })
  })

  it('con la PC y el navegador prendidos y nada apagado, Codex va como está configurado', () => {
    expect(configDeSesion({ apagados: [], navegador: true, pcPrendida: true })).toBeNull()
    expect(Object.keys(configDeSesion({ navegador: true, pcPrendida: false }).plugins)).toEqual(
      PLUGINS_PC_CODEX,
    )
  })

  it('un conector de Codex en palabras de Iridium; los que trae Codex (la PC, el navegador) no se listan', () => {
    expect(conectorDeCodex({ name: 'figma', authStatus: 'notLoggedIn', pluginId: null })).toEqual({
      nombre: 'codex:figma',
      estado: 'falta-sesion',
    })
    expect(conectorDeCodex({ name: 'x', authStatus: 'oAuth', toolsError: 'falló' })?.estado).toBe('falla')
    expect(conectorDeCodex({ name: 'x', runtimeStatus: 'disabled' })?.estado).toBe('apagado-afuera')
    expect(conectorDeCodex({ name: 'apps', authStatus: 'bearerToken' })?.estado).toBe('conectado')
    expect(conectorDeCodex({ name: 'cua_repl', pluginId: 'unified-computer-use@openai-bundled' })).toBeNull()
    expect(nombreVisible('codex:chrome-devtools')).toBe('Chrome Devtools')
    expect(deDonde('codex:figma')).toBe('agregado en Codex')
    expect(estadoEnPalabras('apagado-afuera', false, true).texto).toBe('apagado en Codex')
  })

  it('la conversación de Codex abre con esa configuración, sin tocar la de Codex', async () => {
    const s = servidor({ cuenta: { type: 'chatgpt', planType: 'free' } })
    const motor = crearMotorCodex({ transporte: () => s.transporte })
    let listo: () => void = () => {}
    const cerrada = new Promise<void>((r) => (listo = r))
    const sesion = motor.abrir(
      {
        carpeta: CARPETA,
        conversacion: null,
        instruccion: 'Trabajás desde Iridium.',
        ajuste: { modelo: 'codex:gpt-mini', esfuerzo: 'low' },
        tono: null,
        apagados: ['codex:figma'],
        navegador: true,
        pcPrendida: false,
      },
      (e) => {
        if (e.tipo === 'cerrada') listo()
      },
    )
    sesion.enviar('Seguí')
    await cerrada
    const inicio = s.pedidos.find((p) => p.method === 'thread/start')?.params
    expect(inicio.config).toEqual({
      plugins: Object.fromEntries(PLUGINS_PC_CODEX.map((p) => [p, { enabled: false }])),
      mcp_servers: { figma: { enabled: false } },
    })
    expect(s.pedidos.some((p) => p.method === 'config/value/write' || p.method === 'config/batchWrite')).toBe(
      false,
    )
  })
})

describe('los conectores y la sesión de Codex, en el navegador (OA-I3)', () => {
  it('lista todas las páginas de conectores, sin los de la PC', async () => {
    const s = servidor()
    const motor = crearMotorCodex({ transporte: () => s.transporte })
    expect(await motor.capacidades()).toEqual([
      { nombre: 'codex:figma', estado: 'falta-sesion' },
      { nombre: 'codex:chrome-devtools', estado: 'conectado' },
      { nombre: 'codex:roto', estado: 'falla' },
    ])
  })

  it('Conectar abre la página del conector y termina cuando Codex dice que se conectó', async () => {
    const s = servidor()
    const abiertas: string[] = []
    const motor = crearMotorCodex({
      transporte: () => s.transporte,
      abrirEnNavegador: async (u) => {
        abiertas.push(u)
      },
    })
    await motor.conectar('codex:figma')
    expect(abiertas).toEqual(['https://figma.example/login'])
    expect(s.pedidos.find((p) => p.method === 'mcpServer/oauth/login')?.params).toEqual({ name: 'figma' })
  })

  it('iniciar sesión con ChatGPT abre el navegador y dice si quedó con sesión', async () => {
    for (const [login, quedo] of [
      ['ok', true],
      ['falla', false],
    ] as const) {
      const s = servidor({ login })
      const abiertas: string[] = []
      const motor = crearMotorCodex({
        transporte: () => s.transporte,
        abrirEnNavegador: async (u) => {
          abiertas.push(u)
        },
      })
      expect(await motor.iniciarSesion()).toBe(quedo)
      expect(abiertas).toEqual(['https://auth.openai.example/login'])
      expect(s.pedidos.find((p) => p.method === 'account/login/start')?.params).toEqual({ type: 'chatgpt' })
      // Si no quedó, el intento se cancela para que no quede esperando en Codex.
      expect(s.pedidos.some((p) => p.method === 'account/login/cancel')).toBe(!quedo)
    }
  })

  it('si el usuario no termina, deja de esperar y lo cancela', async () => {
    const s = servidor({ login: 'nunca' })
    const motor = crearMotorCodex({
      transporte: () => s.transporte,
      abrirEnNavegador: async () => {},
      esperaSesionMs: 50,
    })
    expect(await motor.iniciarSesion()).toBe(false)
    expect(s.pedidos.some((p) => p.method === 'account/login/cancel')).toBe(true)
  })
})

describe('el repartidor con Codex (OA-I3)', () => {
  const MODELO: ModeloIa = {
    id: 'codex:gpt-falso-mini',
    nombre: 'GPT falso mini',
    descripcion: 'El más barato',
    esfuerzos: ['low'],
    modeloReal: 'gpt-falso-mini',
    esfuerzoPredeterminado: 'low',
    motor: 'codex',
  }

  it('sin cuenta de ChatGPT, lo dice; al iniciar sesión, aparecen sus modelos', async () => {
    const codex = codexDesdeMotor(crearMotorFalso({ pasoMs: 1 }), [MODELO], { sinSesion: true })
    const motor = crearMotorRepartidor(crearMotorFalso({ pasoMs: 1 }), codex)
    const antes = await motor.verificar()
    expect(antes.estado.tipo === 'listo' && antes.estado.codexSinSesion).toBe(true)
    expect(antes.estado.tipo === 'listo' && antes.estado.codex).toBeUndefined()
    expect(await codex.iniciarSesion()).toBe(true)
    const despues = await motor.verificar()
    expect(despues.estado.tipo === 'listo' && despues.estado.codex?.plan).toBe('free')
    expect(despues.estado.tipo === 'listo' && despues.estado.codexSinSesion).toBeUndefined()
  })

  it('suma los conectores de Codex a los de Claude, conecta cada uno con su IA y a Claude no le pasa los de Codex', async () => {
    const vistos: OpcionesSesion[] = []
    const claude = crearMotorFalso({
      pasoMs: 1,
      alApagados: (_c, a) => vistos.push({ apagados: a } as OpcionesSesion),
    })
    const codex = codexDesdeMotor(crearMotorFalso({ pasoMs: 1 }), [MODELO])
    const motor = crearMotorRepartidor(claude, codex)
    const antes = await motor.capacidadesSesion()
    expect(antes.conectores.filter((c) => c.nombre.startsWith('codex:'))).toEqual([
      { nombre: 'codex:notion', estado: 'falta-sesion' },
      { nombre: 'codex:github', estado: 'conectado' },
    ])
    expect(antes.conectores.some((c) => !c.nombre.startsWith('codex:'))).toBe(true)
    await motor.conectar('codex:notion')
    const despues = await motor.capacidadesSesion()
    expect(despues.conectores.find((c) => c.nombre === 'codex:notion')?.estado).toBe('conectado')

    let listo: () => void = () => {}
    const cerrada = new Promise<void>((r) => (listo = r))
    const s = motor.abrir(
      {
        carpeta: CARPETA,
        conversacion: null,
        instruccion: '',
        ajuste: { modelo: null, esfuerzo: null },
        tono: null,
        apagados: ['codex:figma', 'plugin:design:figma'],
      },
      (e) => {
        if (e.tipo === 'cerrada') listo()
      },
    )
    s.enviar('Hola')
    await cerrada
    expect(vistos[0]?.apagados).toEqual(['plugin:design:figma'])
  })
})

describe('la conversación de Codex (OA-I3)', () => {
  const MODELO: ModeloIa = {
    id: 'codex:gpt-falso-mini',
    nombre: 'GPT falso mini',
    descripcion: 'El más barato',
    esfuerzos: ['low'],
    modeloReal: 'gpt-falso-mini',
    esfuerzoPredeterminado: 'low',
    motor: 'codex',
  }
  let dir: string
  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'oa3-'))
  })
  afterEach(async () => {
    await rm(dir, { recursive: true, force: true, maxRetries: 5 })
  })

  async function armar(modelo: string | null) {
    const alfa = join(dir, 'Alfa')
    await mkdir(join(alfa, 'docs'), { recursive: true })
    await writeFile(join(alfa, 'docs', 'estado.md'), '# Estado\n\n## Preguntas abiertas\n(ninguna)\n')
    const recibidos: { ia: string; texto: string }[] = []
    const comandos: string[] = []
    const fines: FinDeTrabajo[] = []
    const motor = crearMotorRepartidor(
      // Claude responde los comandos él mismo: se lo ve al abrir. Codex no tiene comandos (como el real).
      crearMotorFalso({ pasoMs: 2, alApagados: () => void recibidos.push({ ia: 'claude', texto: '' }) }),
      codexDesdeMotor(
        crearMotorFalso({
          pasoMs: 2,
          comandos: false,
          alTurno: async (_c, t) => void recibidos.push({ ia: 'codex', texto: t }),
        }),
        [MODELO],
      ),
    )
    const c = new Conversaciones({
      motor,
      registro: new ArchivoSesiones(join(dir, 'datos', 'sesiones.json')),
      preguntas: leerPreguntasAbiertas,
      ajuste: async () => ({ modelo, esfuerzo: null }),
      alComando: (n) => comandos.push(n),
      alTerminar: (_r, fin) => fines.push(fin),
      alCambio: () => {},
    })
    return { c, alfa, recibidos, comandos, fines }
  }

  async function hasta(condicion: () => boolean, ms = 10_000): Promise<void> {
    const fin = Date.now() + ms
    while (!condicion()) {
      if (Date.now() > fin) throw new Error('No pasó a tiempo')
      await new Promise((r) => setTimeout(r, 5))
    }
  }

  it('con Codex, lo que empieza con «/» va como texto, aun un comando escondido; y el turno avisa que fue Codex', async () => {
    const { c, alfa, recibidos, comandos, fines } = await armar(MODELO.id)
    await c.seguir(alfa, { nueva: true, texto: '/model gpt' })
    await hasta(() => fines.length === 1)
    expect(recibidos.map((r) => r.ia)).toEqual(['codex'])
    expect(recibidos[0]?.texto).toContain('/model gpt')
    expect(comandos).toEqual([])
    expect(fines[0]?.codex).toBe(true)
  })

  it('con Claude, un comando sigue siendo un comando y el turno no dice Codex', async () => {
    const { c, alfa, recibidos, comandos, fines } = await armar(null)
    await c.seguir(alfa, { nueva: true, texto: '/revisar' })
    await hasta(() => fines.length === 1)
    expect(recibidos[0]?.ia).toBe('claude')
    expect(comandos).toEqual(['revisar'])
    expect(fines[0]?.codex).toBeUndefined()
  })
})
