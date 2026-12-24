// T-341: Codex se recupera solo y no se cambia por Claude sin decirlo. Lo que pasó en otra PC: Codex dejó de contestar
// una vez, sus modelos desaparecieron y todo siguió con Claude hasta reabrir Iridium.
import { describe, expect, it } from 'vitest'
import {
  ajusteParaAbrir,
  ajustePreferido,
  conCodex,
  type EstadoMotor,
  type ModeloIa,
  modelosDelMotor,
  modelosParaElegir,
  modelosSabidos,
} from '../src/compartido/puente'
import { crearMotorCodex, fallaDe, type MotorCodex, type TransporteCodex } from '../src/main/motor/codex'
import { crearMotorFalso, type Motor } from '../src/main/motor/motor'
import { codexDesdeMotor, crearMotorRepartidor } from '../src/main/motor/repartidor'
import { esTextoSinSesion, mensajesDeHistorial } from '../src/main/motor/sdk'

const modelo = (id: string, motor?: 'codex') =>
  ({
    id,
    nombre: id,
    descripcion: '',
    esfuerzos: ['low'],
    modeloReal: id,
    esfuerzoPredeterminado: 'low',
    ...(motor ? { motor } : {}),
  }) as ModeloIa
const GPT = modelo('codex:gpt', 'codex')
const OPUS = modelo('opus')
const CUENTA = { plan: 'plus', uso: null }
const PREFERIDA = {
  ia: 'codex' as const,
  claude: { modelo: null, esfuerzo: null },
  codex: { modelo: GPT.id, esfuerzo: 'low' as const },
}
const mudo = (c: MotorCodex, cuenta: MotorCodex['cuenta']): MotorCodex => ({ ...c, cuenta })
const falso = (o = {}) => crearMotorFalso({ pasoMs: 1, ...o })
const roto = async () => {
  throw new Error('se cayó')
}

describe('la conexión con Codex se recupera (T-341)', () => {
  it('si el primer arranque no contesta, se cierra y el intento siguiente abre otro', async () => {
    let abiertos = 0
    let cerrados = 0
    const transporte = (): TransporteCodex => {
      const contesta = ++abiertos > 1
      let escuchar: (l: string) => void = () => {}
      return {
        escribir(l) {
          const m = JSON.parse(l)
          if (!contesta || m.id === undefined) return
          const result = m.method === 'account/read' ? { account: null } : {}
          setTimeout(() => escuchar(JSON.stringify({ id: m.id, result })), 1)
        },
        alLinea: (f) => {
          escuchar = f
        },
        alCerrar: () => {},
        cerrar: () => {
          cerrados++
        },
      }
    }
    const codex = crearMotorCodex({ transporte, esperaMs: 30 })
    await expect(codex.cuenta()).rejects.toThrow('no respondió a initialize')
    expect(await codex.cuenta()).toBeNull()
    expect([abiertos, cerrados]).toEqual([2, 1])
  })

  it('una sesión vencida que llega solo como texto se reconoce; otra falla, no', () => {
    const vencida = 'Your access token could not be refreshed. Please log out and sign in again.'
    expect(fallaDe({ message: vencida, codexErrorInfo: 'other' })).toEqual({ tipo: 'sin-sesion' })
    expect(fallaDe({ message: 'Algo se rompió', codexErrorInfo: 'other' })).toEqual({ tipo: 'falla' })
  })
})

describe('Codex que no contesta se dice (T-341)', () => {
  const base = codexDesdeMotor(falso(), [GPT])

  it('la verificación trae por qué, sin tocar lo de Claude', async () => {
    const { estado } = await crearMotorRepartidor(falso(), mudo(base, roto)).verificar()
    expect(estado).toMatchObject({ tipo: 'listo', codexFalla: 'se cayó' })
    expect(estado.codexSinSesion).toBeUndefined()
  })

  it('si tarda, Claude no lo espera', async () => {
    const colgado = mudo(base, () => new Promise(() => {}))
    const { estado } = await crearMotorRepartidor(falso(), colgado, 20).verificar()
    expect(estado).toMatchObject({ tipo: 'listo', codexFalla: 'tarda en contestar' })
  })

  it('si ya se sabía de Codex, su cuenta y sus modelos quedan; al volver, la falla se va', () => {
    for (const antes of [
      { tipo: 'listo', suscripcion: null, modelos: [OPUS, GPT], codex: CUENTA },
      { tipo: 'sin-sesion', codex: CUENTA, modelosCodex: [GPT] },
    ] as EstadoMotor[]) {
      const caido = conCodex(antes, { falla: 'x' })
      expect(caido).toEqual({ ...antes, codexFalla: 'x' })
      expect(conCodex(caido, { ...CUENTA, modelos: [GPT] })).toEqual(antes)
      expect(modelosDelMotor(conCodex(antes, null))).not.toContain(GPT)
    }
  })
})

describe('sin saber de Codex, lo elegido no pasa a Claude (T-341)', () => {
  const abrir = (e: EstadoMotor) => ajusteParaAbrir(ajustePreferido(PREFERIDA, modelosSabidos(e)), e).modelo
  const listo: EstadoMotor = { tipo: 'listo', suscripcion: null, modelos: [OPUS] }

  it('con Codex preferido, una nueva va con Codex si no contesta o todavía se verifica', () => {
    expect(abrir({ ...listo, codexFalla: 'x' })).toBe(GPT.id)
    expect(abrir({ tipo: 'verificando' })).toBe(GPT.id)
    // Si contesta y de verdad no tiene cuenta, Claude, como antes.
    expect(abrir({ ...listo, codexSinSesion: true })).toBeNull()
  })

  it('el selector muestra ese modelo, no uno de Claude', () => {
    expect(modelosParaElegir({ ...listo, codexFalla: 'x' }, GPT.id).map((m) => m.id)).toEqual([
      'opus',
      GPT.id,
    ])
    expect(modelosParaElegir({ ...listo, codexFalla: 'x' }, 'opus')).toEqual([OPUS])
  })
})

describe('la falla de Claude no esconde a Codex (T-341)', () => {
  const claudeRoto: Motor = { ...falso(), verificar: roto, conversaciones: roto, capacidadesSesion: roto }
  const con = (c: Partial<MotorCodex>) =>
    crearMotorRepartidor(claudeRoto, { ...codexDesdeMotor(falso(), [GPT]), ...c })

  it('siguen su cuenta, sus conversaciones y sus conectores', async () => {
    const m = con({ conversaciones: async () => [{ id: 'codex:h1', modificada: 1, titulo: 'Hola' }] })
    expect((await m.verificar()).estado).toMatchObject({ tipo: 'falla', modelosCodex: [GPT] })
    expect((await m.conversaciones('D:\\Alfa')).map((c) => c.id)).toEqual(['codex:h1'])
    expect((await m.capacidadesSesion())?.conectores.length).toBeGreaterThan(0)
  })

  it('sin nada de Codex, la falla de Claude se dice', async () => {
    const m = con({ conversaciones: async () => [], capacidades: async () => [] })
    await expect(m.conversaciones('D:\\Alfa')).rejects.toThrow('se cayó')
    await expect(m.capacidadesSesion()).rejects.toThrow('se cayó')
  })
})

describe('el texto en inglés de Claude Code sin sesión no se muestra (R-223)', () => {
  const texto = 'Failed to authenticate: this login reached its time limit and cannot be renewed.'
  it('el suyo se saca; uno igual escrito por la IA, no', () => {
    const de = (model: string) => ({ model, content: [{ type: 'text', text: texto }] })
    expect(esTextoSinSesion(de('<synthetic>'))).toBe(true)
    expect(esTextoSinSesion(de('claude-opus'))).toBe(false)
    const m = { type: 'assistant', uuid: 'a', session_id: 's', parent_tool_use_id: null }
    // biome-ignore lint/suspicious/noExplicitAny: un mensaje guardado, con lo justo.
    const leer = (model: string) => mensajesDeHistorial([{ ...m, message: de(model) }] as any, 'D:\\Alfa')
    expect(leer('<synthetic>')).toEqual([])
    expect(leer('claude-opus')).toHaveLength(1)
  })
})
