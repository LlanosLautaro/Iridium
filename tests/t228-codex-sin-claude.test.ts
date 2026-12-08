// T-228: Codex no depende de Claude Code. En una PC sin sesión de Claude (o donde Claude no arranca) se ve la cuenta de
// Codex, se inicia sesión con ChatGPT, aparecen sus modelos y una conversación nueva trabaja con Codex.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  ajusteParaAbrir,
  type CambioConversacion,
  codexDe,
  type EstadoMotor,
  type ModeloIa,
  modelosDelMotor,
} from '../src/compartido/puente'
import { Conversaciones } from '../src/main/app/conversacion'
import { leerPreguntasAbiertas } from '../src/main/app/proyectos'
import { elegirModeloDemo } from '../src/main/core/demo'
import { ArchivoSesiones } from '../src/main/infra/sesiones'
import { crearMotorFalso, type OpcionesSesion } from '../src/main/motor/motor'
import { codexDesdeMotor, crearMotorRepartidor } from '../src/main/motor/repartidor'

const MODELO: ModeloIa = {
  id: 'codex:gpt-falso-mini',
  nombre: 'GPT falso mini',
  descripcion: 'El más barato',
  esfuerzos: ['low', 'medium'],
  modeloReal: 'gpt-falso-mini',
  esfuerzoPredeterminado: 'medium',
  motor: 'codex',
}
const SIN_AJUSTE = { modelo: null, esfuerzo: null }

describe('el estado de Codex va con cualquier estado de Claude Code (T-228)', () => {
  it('con Claude sin sesión: Codex sin cuenta lo dice y, al iniciar sesión, trae su cuenta y sus modelos', async () => {
    const codex = codexDesdeMotor(crearMotorFalso({ pasoMs: 1 }), [MODELO], { sinSesion: true })
    const motor = crearMotorRepartidor(crearMotorFalso({ pasoMs: 1, estado: { tipo: 'sin-sesion' } }), codex)
    const antes = (await motor.verificar()).estado
    expect(antes).toEqual({ tipo: 'sin-sesion', codexSinSesion: true })
    expect(modelosDelMotor(antes)).toEqual([])

    expect(await codex.iniciarSesion()).toBe(true)
    const despues = (await motor.verificar()).estado
    expect(despues.tipo).toBe('sin-sesion')
    expect(despues.codex?.plan).toBe('free')
    expect(despues.codexSinSesion).toBeUndefined()
    expect(modelosDelMotor(despues)).toEqual([MODELO])
  })

  it('con Claude listo, los modelos de Codex siguen yendo con los suyos', async () => {
    const codex = codexDesdeMotor(crearMotorFalso({ pasoMs: 1 }), [MODELO])
    const estado = (await crearMotorRepartidor(crearMotorFalso({ pasoMs: 1 }), codex).verificar()).estado
    expect(estado.tipo).toBe('listo')
    expect(estado.modelosCodex).toBeUndefined()
    expect(modelosDelMotor(estado).at(-1)).toEqual(MODELO)
  })

  it('lo de Codex se lleva de un estado a otro', () => {
    const cuenta = { plan: 'plus', uso: null }
    expect(codexDe({ tipo: 'sin-sesion', codex: cuenta, modelosCodex: [MODELO] })).toEqual({
      codex: cuenta,
      modelosCodex: [MODELO],
    })
    expect(codexDe({ tipo: 'falla', motivo: 'x', codexSinSesion: true })).toEqual({ codexSinSesion: true })
    expect(codexDe({ tipo: 'sin-sesion' })).toEqual({})
  })
})

describe('con qué se abre una conversación nueva (T-228)', () => {
  const cuenta = { plan: 'free', uso: null }
  const sinClaude: EstadoMotor = { tipo: 'sin-sesion', codex: cuenta, modelosCodex: [MODELO] }

  it('sin Claude Code y con Codex, va con el primer modelo de Codex, como lo muestra el selector', () => {
    expect(ajusteParaAbrir(SIN_AJUSTE, sinClaude)).toEqual({ modelo: MODELO.id, esfuerzo: null })
    expect(ajusteParaAbrir({ modelo: 'opus', esfuerzo: 'high' }, sinClaude).modelo).toBe(MODELO.id)
    expect(
      ajusteParaAbrir(SIN_AJUSTE, {
        tipo: 'falla',
        motivo: 'no está',
        codex: cuenta,
        modelosCodex: [MODELO],
      }),
    ).toEqual({ modelo: MODELO.id, esfuerzo: null })
    // El de Codex ya elegido queda como está.
    expect(ajusteParaAbrir({ modelo: MODELO.id, esfuerzo: 'medium' }, sinClaude)).toEqual({
      modelo: MODELO.id,
      esfuerzo: 'medium',
    })
  })

  it('con Claude listo, o sin ninguna de las dos, no cambia nada', () => {
    const listo: EstadoMotor = { tipo: 'listo', suscripcion: 'max', modelos: [MODELO], codex: cuenta }
    expect(ajusteParaAbrir(SIN_AJUSTE, listo)).toEqual(SIN_AJUSTE)
    expect(ajusteParaAbrir(SIN_AJUSTE, { tipo: 'sin-sesion' })).toEqual(SIN_AJUSTE)
    expect(ajusteParaAbrir(SIN_AJUSTE, { tipo: 'sin-sesion', codexSinSesion: true })).toEqual(SIN_AJUSTE)
    // Un modelo de Codex que hoy no se ofrece cuenta como sin elegir (OA-I4); verificando, no se toca.
    expect(ajusteParaAbrir({ modelo: 'codex:viejo', esfuerzo: 'low' }, { tipo: 'sin-sesion' })).toEqual(
      SIN_AJUSTE,
    )
    expect(ajusteParaAbrir({ modelo: 'codex:viejo', esfuerzo: 'low' }, { tipo: 'verificando' }).modelo).toBe(
      'codex:viejo',
    )
  })

  it('la demo ofrece los modelos de Codex aunque Claude no tenga sesión', () => {
    expect(elegirModeloDemo(sinClaude).modelo?.id).toBe(MODELO.id)
  })
})

describe('la conversación con Codex sin sesión de Claude (T-228)', () => {
  let raiz: string
  let alfa: string
  let cambios: CambioConversacion[]
  beforeEach(async () => {
    raiz = await mkdtemp(join(tmpdir(), 'iridium-t228-'))
    alfa = join(raiz, 'Alfa')
    await mkdir(join(alfa, 'docs'), { recursive: true })
    await writeFile(join(alfa, 'docs', 'estado.md'), '# Estado\n\n## Preguntas abiertas\n(ninguna)\n')
    cambios = []
  })
  afterEach(async () => {
    await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 })
  })

  async function hasta(condicion: () => boolean, ms = 3_000): Promise<void> {
    const fin = Date.now() + ms
    while (!condicion()) {
      if (Date.now() > fin) throw new Error('No pasó a tiempo')
      await new Promise((r) => setTimeout(r, 5))
    }
  }

  function armar(modelo: string | null) {
    const abiertasCodex: OpcionesSesion[] = []
    let abiertasClaude = 0
    const falso = crearMotorFalso({ pasoMs: 5, estado: { tipo: 'sin-sesion' } })
    const claude = {
      ...falso,
      abrir: (...a: Parameters<typeof falso.abrir>) => {
        abiertasClaude++
        return falso.abrir(...a)
      },
    }
    const codex = codexDesdeMotor(crearMotorFalso({ pasoMs: 5, comandos: false }), [MODELO], {
      alAbrir: (o) => abiertasCodex.push(o),
    })
    const c = new Conversaciones({
      motor: crearMotorRepartidor(claude, codex),
      registro: new ArchivoSesiones(join(raiz, 'datos', 'sesiones.json')),
      preguntas: leerPreguntasAbiertas,
      alCambio: (x) => cambios.push(x),
      ajuste: async () => ({ modelo, esfuerzo: null }),
      motorListo: async () => ({ tipo: 'sin-sesion' }),
    })
    return { c, abiertasCodex, claude: () => abiertasClaude }
  }

  it('con un modelo de Codex, el mensaje sale y trabaja Codex: no pide la sesión de Claude', async () => {
    const { c, abiertasCodex, claude } = armar(MODELO.id)
    await c.seguir(alfa, { texto: 'Hacé la grilla' })
    await hasta(() => cambios.at(-1)?.ficha?.estado === 'terminada')
    expect(abiertasCodex).toHaveLength(1)
    expect(claude()).toBe(0)
    expect(cambios.flatMap((x) => x.entradas).some((e) => e.tipo === 'sin-sesion')).toBe(false)
    await c.detenerTodo()
  })

  it('con un modelo de Claude, sigue avisando que falta su sesión', async () => {
    const { c, abiertasCodex, claude } = armar(null)
    await c.seguir(alfa, { texto: 'Hacé la grilla' })
    expect(abiertasCodex).toHaveLength(0)
    expect(claude()).toBe(0)
    expect(cambios.flatMap((x) => x.entradas).at(-1)).toMatchObject({ tipo: 'sin-sesion', enviado: false })
  })
})
