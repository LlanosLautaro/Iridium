// D-366: el plan de Claude sale de la cuenta, no de lo que guardó Claude Code al iniciar sesión (que queda viejo al
// cambiar de plan). La primera vez que se conoce, lo medido con el plan viejo pasa al de la cuenta, una sola vez; y
// lo medido con un plan queda guardado para cuando se vuelve a él.
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { corregirPlanes, gastoDeLosTamanos, nombreDelPlan, planDeLaCuenta } from '../src/main/core/tamanos'
import { ArchivoArranques, type RenglonArranque } from '../src/main/infra/arranques'

const T0 = new Date(2026, 11, 10, 22, 0).getTime()
const MIN = 60_000

const paso = (i: number, plan: string, gasto: number): RenglonArranque => ({
  cuando: T0 + i * 120 * MIN,
  momento: 'avance',
  resultado: 'arranco',
  sinUsarIridium: 600,
  ausente: true,
  ausenteAlTerminar: true,
  paso: { frente: 'Alfa', carpeta: 'alfa', texto: `Paso ${i}`, tamano: 'grande', linea: 1 },
  plan,
  uso: { antes: { periodo: 10, semana: 5 }, despues: { periodo: 10 + gasto, semana: 6 } },
  termino: T0 + i * 120 * MIN + 30 * MIN,
})

describe('el plan de la cuenta', () => {
  it('distingue Pro, Max 5x y Max 20x', () => {
    expect(planDeLaCuenta({ tipo: 'claude_pro', nivel: 'default_claude_ai' })).toBe('pro')
    expect(planDeLaCuenta({ tipo: 'claude_max', nivel: 'default_claude_max_5x' })).toBe('max-5x')
    expect(planDeLaCuenta({ tipo: 'claude_max', nivel: 'default_claude_max_20x' })).toBe('max-20x')
    expect(planDeLaCuenta({ tipo: 'claude_max', nivel: null })).toBe('max')
    expect(planDeLaCuenta({ tipo: null, nivel: null })).toBeNull()
    expect(planDeLaCuenta(null)).toBeNull()
  })

  it('se muestra con su nombre', () => {
    expect(nombreDelPlan('max-5x')).toBe('Max 5x')
    expect(nombreDelPlan('max-20x')).toBe('Max 20x')
    expect(nombreDelPlan('pro')).toBe('Pro')
  })
})

describe('lo anotado con el plan viejo de Claude Code', () => {
  it('pasa al de la cuenta si Claude Code dice otro, y solo una vez', () => {
    const datos = {
      momentos: [paso(0, 'pro', 13)],
      medidas: [{ plan: 'pro', tamano: 'grande' as const, cuando: 1, gasto: 13 }],
    }
    const c = corregirPlanes({ ...datos, yaCorregido: false }, 'max-5x', 'pro')
    expect(c?.momentos[0]?.plan).toBe('max-5x')
    expect(c?.medidas[0]?.plan).toBe('max-5x')
    expect(corregirPlanes({ ...datos, yaCorregido: true }, 'max-5x', 'pro')).toBeNull()
    // Si Claude Code dice lo mismo que la cuenta, no hay nada viejo.
    expect(corregirPlanes({ ...datos, yaCorregido: false }, 'pro', 'pro')).toBeNull()
    // Sin saber qué dice Claude Code, no adivina.
    expect(corregirPlanes({ ...datos, yaCorregido: false }, 'max-5x', null)).toBeNull()
  })
})

describe('en arranques.json', () => {
  let carpeta = ''
  afterEach(async () => {
    if (carpeta) await rm(carpeta, { recursive: true, force: true })
  })

  it('la primera vez corrige y anota el plan; al volver a Pro, lo de Max queda aparte', async () => {
    carpeta = await mkdtemp(join(tmpdir(), 'iridium-d366-'))
    const a = new ArchivoArranques(join(carpeta, 'arranques.json'))
    await a.guardar({ momentos: [paso(0, 'pro', 11), paso(1, 'pro', 13)] })

    // Sin lo de Claude Code todavía, espera.
    expect(await a.alPlanDeLaCuenta('max-5x', null)).toBe(0)
    expect((await a.leer()).planCuenta).toBeUndefined()

    expect(await a.alPlanDeLaCuenta('max-5x', 'pro')).toBe(2)
    const d = await a.leer()
    expect(d.planCuenta).toBe('max-5x')
    expect(d.momentos.map((m) => m.plan)).toEqual(['max-5x', 'max-5x'])

    // Vuelve a Pro: no se corrige nada más; lo de Max no cuenta para Pro, y sigue guardado para cuando vuelva.
    expect(await a.alPlanDeLaCuenta('pro', 'pro')).toBe(0)
    const e = await a.leer()
    expect(e.planCuenta).toBe('pro')
    const conPro = gastoDeLosTamanos(e.momentos, { plan: 'pro', medidas: e.medidas })
    expect(conPro.porTamano.find((p) => p.tamano === 'grande')?.pasos).toBe(0)
    const conMax = gastoDeLosTamanos(e.momentos, { plan: 'max-5x', medidas: e.medidas })
    expect(conMax.porTamano.find((p) => p.tamano === 'grande')).toMatchObject({ pasos: 2, maximo: 13 })

    // Queda en el disco.
    const enDisco = JSON.parse(await readFile(join(carpeta, 'arranques.json'), 'utf8')) as {
      planCuenta?: string
    }
    expect(enDisco.planCuenta).toBe('pro')
  })
})
