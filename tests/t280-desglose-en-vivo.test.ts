// T-280 (Q-506): el desglose del contexto también mientras la IA trabaja, no solo al terminar el turno.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { CambioConversacion, ContextoConversacion } from '../src/compartido/puente'
import { Conversaciones, contextoEnVivoCon } from '../src/main/app/conversacion'
import { leerPreguntasAbiertas } from '../src/main/app/proyectos'
import { ArchivoSesiones } from '../src/main/infra/sesiones'
import { crearMotorFalso } from '../src/main/motor/motor'

const total = (usados: number): ContextoConversacion => ({
  usados,
  maximo: 200_000,
  porcentaje: Math.round((usados / 200_000) * 100),
  categorias: null,
  cacheMs: 3_600_000,
  ultimoPedido: 1,
})

const anterior: ContextoConversacion = {
  ...total(60_000),
  categorias: [
    { id: 'system_prompt', nombre: 'System prompt', tokens: 3_000, clase: 'usado' },
    { id: 'system_tools', nombre: 'System tools', tokens: 12_000, clase: 'usado' },
    { id: 'messages', nombre: 'Messages', tokens: 45_000, clase: 'usado' },
    { id: 'autocompact_buffer', nombre: 'Autocompact buffer', tokens: 33_000, clase: 'reserva' },
    { id: 'free_space', nombre: 'Free space', tokens: 107_000, clase: 'libre' },
  ],
}

describe('el desglose en vivo (T-280)', () => {
  it('lo fijo queda como en el anterior, lo nuevo va a la conversación y lo libre es lo que queda', () => {
    const c = contextoEnVivoCon(anterior, total(80_000))
    expect(c.enVivo).toBe(true)
    expect(c.usados).toBe(80_000)
    expect(c.categorias?.map((x) => [x.id, x.tokens])).toEqual([
      ['system_prompt', 3_000],
      ['system_tools', 12_000],
      ['messages', 65_000],
      ['autocompact_buffer', 33_000],
      ['free_space', 87_000],
    ])
  })

  it('sin desglose anterior, sin la conversación en él o con otra ventana, va solo el total', () => {
    expect(contextoEnVivoCon(null, total(80_000))).toMatchObject({ categorias: null, enVivo: true })
    expect(contextoEnVivoCon(total(60_000), total(80_000)).categorias).toBeNull()
    const sinConversacion = {
      ...anterior,
      categorias: anterior.categorias!.filter((x) => x.id !== 'messages'),
    }
    expect(contextoEnVivoCon(sinConversacion, total(80_000)).categorias).toBeNull()
    expect(contextoEnVivoCon(anterior, { ...total(80_000), maximo: 1_000_000 }).categorias).toBeNull()
  })

  it('nunca da números negativos aunque el total baje (después de resumir)', () => {
    const c = contextoEnVivoCon(anterior, total(10_000))
    expect(c.categorias?.find((x) => x.id === 'messages')?.tokens).toBe(0)
    expect(c.categorias?.every((x) => x.tokens >= 0)).toBe(true)
  })
})

describe('la conversación con el desglose mientras la IA trabaja (T-280)', () => {
  let raiz: string
  let alfa: string
  let cambios: CambioConversacion[]
  beforeEach(async () => {
    raiz = await mkdtemp(join(tmpdir(), 'iridium-t280-'))
    alfa = join(raiz, 'Alfa')
    await mkdir(join(alfa, 'docs'), { recursive: true })
    await writeFile(join(alfa, 'docs', 'estado.md'), '# Estado\n\n## Preguntas abiertas\n(ninguna)\n')
    cambios = []
  })
  afterEach(async () => {
    await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 })
  })

  async function hasta(condicion: () => boolean, ms = 2_000): Promise<void> {
    const fin = Date.now() + ms
    while (!condicion()) {
      if (Date.now() > fin) throw new Error('No pasó a tiempo')
      await new Promise((r) => setTimeout(r, 5))
    }
  }

  it('el primer turno sube sin desglose; el segundo, con el del primero y lo nuevo en la conversación', async () => {
    const c = new Conversaciones({
      motor: crearMotorFalso({ pasoMs: 10 }),
      registro: new ArchivoSesiones(join(raiz, 'datos', 'sesiones.json')),
      preguntas: leerPreguntasAbiertas,
      alCambio: (x) => cambios.push(x),
      ajuste: async () => ({ modelo: null, esfuerzo: null }),
      motorListo: async () => ({ tipo: 'listo', suscripcion: 'max', modelos: [] }),
    })
    const ultimo = () => cambios.at(-1)
    await c.seguir(alfa, {})
    await hasta(() => ultimo()?.contexto?.enVivo === true)
    expect(ultimo()?.contexto).toMatchObject({ usados: 35_000, categorias: null })
    await hasta(() => ultimo()?.ficha?.estado === 'terminada' && ultimo()?.contexto?.usados === 50_000)
    expect(ultimo()?.contexto?.enVivo).toBeUndefined()

    await c.seguir(alfa, { texto: 'otra cosa' })
    // Apenas empieza, antes de la primera respuesta: el del final anterior, ya marcado como aproximado.
    expect(ultimo()?.ficha?.estado).toBe('trabajando')
    expect(ultimo()?.contexto).toMatchObject({ usados: 50_000, enVivo: true })
    await hasta(() => ultimo()?.contexto?.usados === 65_000)
    const vivo = ultimo()?.contexto
    expect(ultimo()?.ficha?.estado).toBe('trabajando')
    expect(vivo?.usados).toBe(65_000)
    expect(vivo?.categorias?.map((x) => [x.id, x.tokens])).toEqual([
      ['system_prompt', 3_000],
      ['system_tools', 12_000],
      ['memory_files', 5_000],
      ['messages', 45_000],
      ['free_space', 135_000],
    ])
    // Al terminar, el exacto lo reemplaza.
    await hasta(() => ultimo()?.ficha?.estado === 'terminada' && ultimo()?.contexto?.usados === 80_000)
    expect(ultimo()?.contexto?.enVivo).toBeUndefined()
    await c.detenerTodo()
  })
})
