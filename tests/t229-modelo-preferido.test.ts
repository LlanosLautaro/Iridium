// T-229 (R-184): la IA y el modelo preferidos en Ajustes › IA. Cada conversación nueva y el avance solo arrancan con el
// preferido; lo elegido en el chat del proyecto vale solo para esa conversación, y el avance solo nunca lo hereda.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  type AjusteIa,
  ajustePreferido,
  esfuerzoPreferido,
  IA_PREFERIDA_INICIAL,
  type IaPreferida,
  type ModeloIa,
} from '../src/compartido/puente'
import { Conversaciones } from '../src/main/app/conversacion'
import { ArchivoConfig } from '../src/main/infra/config'
import { ArchivoSesiones } from '../src/main/infra/sesiones'
import { crearMotorFalso, type Motor } from '../src/main/motor/motor'

const CODEX: ModeloIa = {
  id: 'codex:gpt-falso-mini',
  nombre: 'GPT falso mini',
  descripcion: 'De prueba',
  esfuerzos: ['low', 'medium'],
  esfuerzoPredeterminado: 'low',
  modeloReal: null,
  motor: 'codex',
}

const preferida = (cambio: Partial<IaPreferida> = {}): IaPreferida => ({
  ia: 'claude',
  claude: { modelo: 'claude-opus-5-5', esfuerzo: 'high' },
  codex: { modelo: CODEX.id, esfuerzo: 'medium' },
  ...cambio,
})

describe('el ajuste preferido', () => {
  it('es el de la IA preferida', () => {
    expect(ajustePreferido(preferida())).toEqual({ modelo: 'claude-opus-5-5', esfuerzo: 'high' })
    expect(ajustePreferido(preferida({ ia: 'codex' }))).toEqual({ modelo: CODEX.id, esfuerzo: 'medium' })
  })

  it('con Codex sin modelo elegido o que hoy no se ofrece, es el de Claude', () => {
    const sinModelo = preferida({ ia: 'codex', codex: { modelo: null, esfuerzo: null } })
    expect(ajustePreferido(sinModelo).modelo).toBe('claude-opus-5-5')
    expect(ajustePreferido(preferida({ ia: 'codex' }), []).modelo).toBe('claude-opus-5-5')
    expect(ajustePreferido(preferida({ ia: 'codex' }), [CODEX]).modelo).toBe(CODEX.id)
  })

  it('al principio es el de Claude Code, sin elegir nada', () => {
    expect(ajustePreferido(IA_PREFERIDA_INICIAL)).toEqual({ modelo: null, esfuerzo: null })
  })

  it('el esfuerzo preferido es el elegido con ese modelo; con otro, el de siempre', () => {
    expect(esfuerzoPreferido(preferida(), CODEX.id)).toBe('medium')
    expect(esfuerzoPreferido(preferida(), 'claude-opus-5-5')).toBe('high')
    expect(esfuerzoPreferido(preferida(), 'claude-fable-5-2')).toBeNull()
  })
})

describe('la configuración guarda la IA preferida', () => {
  let dir: string
  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'iridium-t229-'))
  })
  afterEach(async () => {
    // Algo puede seguir escribiendo un instante después de terminar la prueba: sin reintentos fallaba a veces (ENOTEMPTY).
    await rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  })

  it('sin el campo, o roto, es Claude con el de siempre; guardada, vuelve igual', async () => {
    const archivo = join(dir, 'config.json')
    await writeFile(archivo, JSON.stringify({ version: 1 }))
    expect((await new ArchivoConfig(archivo).leer()).iaPreferida).toEqual(IA_PREFERIDA_INICIAL)
    await writeFile(archivo, JSON.stringify({ version: 1, iaPreferida: { ia: 'gemini' } }))
    expect((await new ArchivoConfig(archivo).leer()).iaPreferida).toEqual(IA_PREFERIDA_INICIAL)
    const config = new ArchivoConfig(archivo)
    await config.guardar({ iaPreferida: preferida({ ia: 'codex' }) })
    expect((await new ArchivoConfig(archivo).leer()).iaPreferida).toEqual(preferida({ ia: 'codex' }))
  })
})

describe('el avance solo no hereda el modelo elegido en el chat (R-184)', () => {
  let dir: string
  let alfa: string
  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'iridium-t229-'))
    alfa = join(dir, 'Alfa')
    await mkdir(join(alfa, 'docs'), { recursive: true })
  })
  afterEach(async () => {
    // Algo puede seguir escribiendo un instante después de terminar la prueba: sin reintentos fallaba a veces (ENOTEMPTY).
    await rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  })

  /** Las conversaciones con un motor falso que anota con qué ajuste se abre cada sesión. */
  function armar(delChat: AjusteIa) {
    const falso = crearMotorFalso({ pasoMs: 5 })
    const abiertas: AjusteIa[] = []
    const motor: Motor = {
      ...falso,
      abrir: (opciones, alEvento) => {
        abiertas.push(opciones.ajuste)
        return falso.abrir(opciones, alEvento)
      },
    }
    const c = new Conversaciones({
      motor,
      registro: new ArchivoSesiones(join(dir, 'sesiones.json')),
      preguntas: async () => [],
      alCambio: () => {},
      // En el chat de Alfa se eligió Fable para una tarea.
      ajuste: async () => delChat,
      preferida: async () => preferida(),
    })
    return { c, abiertas }
  }

  async function hasta(condicion: () => boolean): Promise<void> {
    const fin = Date.now() + 10_000
    while (!condicion()) {
      if (Date.now() > fin) throw new Error('No pasó a tiempo')
      await new Promise((r) => setTimeout(r, 5))
    }
  }

  it('con «el preferido» y Claude, el avance trabaja con el modelo y el esfuerzo preferidos de Claude', async () => {
    const { c, abiertas } = armar({ modelo: 'claude-fable-5-2', esfuerzo: 'max' })
    await c.seguir(
      alfa,
      { nueva: true, texto: 'Avance solo: sigue…' },
      { arranque: Date.now(), motivo: 'avance', paso: 'Ver', ia: 'claude', modelo: 'claude-opus-5-5' },
    )
    await hasta(() => abiertas.length > 0)
    expect(abiertas[0]).toEqual({ modelo: 'claude-opus-5-5', esfuerzo: 'high' })
  })

  it('con el de Claude Code de preferido (sin modelo), tampoco usa el del chat', async () => {
    const { c, abiertas } = armar({ modelo: 'claude-fable-5-2', esfuerzo: 'max' })
    await c.seguir(
      alfa,
      { nueva: true, texto: 'Avance solo: sigue…' },
      { arranque: Date.now(), motivo: 'avance', paso: 'Ver', ia: 'claude', modelo: null },
    )
    await hasta(() => abiertas.length > 0)
    expect(abiertas[0]).toEqual({ modelo: 'claude-opus-5-5', esfuerzo: 'high' })
  })

  it('el usuario, en su conversación, sigue con lo que eligió en el chat', async () => {
    const { c, abiertas } = armar({ modelo: 'claude-fable-5-2', esfuerzo: 'max' })
    await c.seguir(alfa, { nueva: true, texto: 'Hola' })
    await hasta(() => abiertas.length > 0)
    expect(abiertas[0]).toEqual({ modelo: 'claude-fable-5-2', esfuerzo: 'max' })
    expect((await c.abrir(alfa)).ajusteAvance).toBeNull()
  })

  it('la conversación del avance dice con qué trabaja, para el selector; elegir otro lo deja en el del chat (T-268)', async () => {
    const { c, abiertas } = armar({ modelo: 'claude-haiku-5-5', esfuerzo: null })
    await c.seguir(
      alfa,
      { nueva: true, texto: 'Avance solo: sigue…' },
      { arranque: Date.now(), motivo: 'avance', paso: 'Ver', ia: 'claude', modelo: 'claude-opus-5-5' },
    )
    await hasta(() => abiertas.length > 0)
    expect((await c.abrir(alfa)).ajusteAvance).toEqual({ modelo: 'claude-opus-5-5', esfuerzo: 'high' })
    c.ajustar(alfa, { modelo: 'claude-sonnet-5-5', esfuerzo: null })
    expect((await c.abrir(alfa)).ajusteAvance).toBeNull()
  })
})
