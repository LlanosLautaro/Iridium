// T-321: cada conversación recuerda con qué modelo trabaja. Volver a una lo pone de nuevo en el proyecto; elegir uno de
// la otra IA no cambia el de la que estaba. Con el motor falso, sin gastar.
import { mkdir, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { AjusteIa } from '../src/compartido/puente'
import { Conversaciones } from '../src/main/app/conversacion'
import { ArchivoSesiones } from '../src/main/infra/sesiones'
import { IdConversacion } from '../src/main/ipc/esquemas'
import { crearMotorFalso, type Motor } from '../src/main/motor/motor'
import { quieta } from './ayuda-conversaciones'

const HAIKU: AjusteIa = { modelo: 'haiku', esfuerzo: null }
const OPUS: AjusteIa = { modelo: 'opus', esfuerzo: 'high' }
const SONNET: AjusteIa = { modelo: 'sonnet', esfuerzo: 'low' }
const CODEX: AjusteIa = { modelo: 'codex:gpt-falso', esfuerzo: 'low' }
const PREFERIDO: AjusteIa = { modelo: null, esfuerzo: null }

describe('cada conversación recuerda su modelo (T-321)', () => {
  let dir: string
  let alfa: string
  let elegido: AjusteIa | null
  let motor: Motor
  const abiertas: AjusteIa[] = []
  const cambiadas: AjusteIa[] = []
  /** La sesión sigue abierta después del turno, como las de Claude Code de verdad. */
  let sigueAbierta: boolean

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'iridium-t321-'))
    alfa = join(dir, 'Alfa')
    await mkdir(join(alfa, 'docs'), { recursive: true })
    elegido = null
    abiertas.length = 0
    cambiadas.length = 0
    sigueAbierta = false
    const falso = crearMotorFalso({ pasoMs: 5 })
    motor = {
      ...falso,
      abrir: (opciones, alEvento) => {
        abiertas.push(opciones.ajuste)
        const sesion = falso.abrir(opciones, (e) => {
          if (e.tipo !== 'cerrada' || !sigueAbierta) alEvento(e)
        })
        return {
          ...sesion,
          ajustar: (a) => {
            cambiadas.push(a)
            sesion.ajustar(a)
          },
        }
      },
    }
  })
  afterEach(async () => {
    await rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  })

  /** Como al abrir Iridium: otra vez desde el disco, con el mismo motor. */
  function armar() {
    const registro = new ArchivoSesiones(join(dir, 'sesiones.json'))
    const c = new Conversaciones({
      motor,
      registro,
      preguntas: async () => [],
      alCambio: () => {},
      ajuste: async () => elegido ?? PREFERIDO,
      preferida: async () => ({ ia: 'claude', claude: OPUS, codex: CODEX }),
      alVolver: async (_, a) => {
        elegido = a
      },
    })
    return { c, registro }
  }

  async function hasta(condicion: () => boolean | Promise<boolean>): Promise<void> {
    const fin = Date.now() + 10_000
    while (!(await condicion())) {
      if (Date.now() > fin) throw new Error('No pasó a tiempo')
      await new Promise((r) => setTimeout(r, 5))
    }
  }

  /** Una conversación nueva con ese modelo, terminada y guardada; devuelve su id. */
  async function charla({ c, registro }: ReturnType<typeof armar>, ajuste: AjusteIa, texto: string) {
    elegido = ajuste
    await c.seguir(alfa, { nueva: true, texto })
    await hasta(async () => (await c.abrir(alfa)).ficha?.estado === 'terminada')
    const id = (await c.abrir(alfa)).id as string
    // En el disco, no solo en la memoria de esta: otra puede abrirse desde ahí.
    await quieta(c, alfa)
    expect((await registro.de(id))?.ultimoEstado).toBe('terminada')
    expect((await registro.de(id))?.ajuste).toEqual(ajuste)
    return id
  }

  it('volver a una anterior trae su modelo, y lo que se manda va con él', async () => {
    const a = armar()
    const primera = await charla(a, HAIKU, 'Primera')
    const segunda = await charla(a, OPUS, 'Segunda')
    await a.c.elegir(alfa, primera)
    expect(elegido).toEqual(HAIKU)
    await a.c.seguir(alfa, { texto: 'Sigo' })
    expect(abiertas.at(-1)).toEqual(HAIKU)
    await hasta(async () => (await a.c.abrir(alfa)).ficha?.estado === 'terminada')
    await a.c.elegir(alfa, segunda)
    expect(elegido).toEqual(OPUS)
  })

  it('el elegido sin mandar nada también queda; uno de la otra IA no es de ella', async () => {
    const a = armar()
    const primera = await charla(a, HAIKU, 'Primera')
    await a.c.recordar(alfa, primera, SONNET)
    await a.c.recordar(alfa, primera, CODEX)
    await charla(a, OPUS, 'Segunda')
    await a.c.elegir(alfa, primera)
    expect(elegido).toEqual(SONNET)
  })

  it('volver a la de ahora desde una nueva sin empezar deshace el modelo de la nueva, también en su sesión', async () => {
    const a = armar()
    sigueAbierta = true
    const una = await charla(a, HAIKU, 'Una')
    elegido = OPUS
    a.c.ajustar(alfa, OPUS)
    await a.c.elegir(alfa, una)
    expect(elegido).toEqual(HAIKU)
    expect(cambiadas.at(-1)).toEqual(HAIKU)
  })

  it('una sin modelo guardado vuelve al preferido', async () => {
    const a = armar()
    const vieja = await charla(a, HAIKU, 'De antes')
    await charla(a, OPUS, 'Nueva')
    const r = await a.registro.de(vieja)
    if (!r) throw new Error('sin resumen')
    const { ajuste: _, ...sinModelo } = r
    await a.registro.guardar(vieja, sinModelo, { ajuste: undefined })
    await a.c.elegir(alfa, vieja)
    expect(elegido).toBeNull()
  })

  it('al abrir Iridium de nuevo, la última aparece con el suyo', async () => {
    await charla(armar(), HAIKU, 'La última')
    elegido = OPUS
    await armar().c.abrir(alfa)
    expect(elegido).toEqual(HAIKU)
  })

  it('la del avance solo recuerda con qué trabajó', async () => {
    const a = armar()
    elegido = HAIKU
    await a.c.seguir(
      alfa,
      { nueva: true, texto: 'Avance solo: sigue…' },
      { arranque: Date.now(), motivo: 'avance', paso: 'Ver', ia: 'claude', modelo: null },
    )
    await hasta(async () => (await a.c.abrir(alfa)).ficha?.estado === 'terminada')
    const id = (await a.c.abrir(alfa)).id as string
    await hasta(async () => (await a.registro.de(id))?.ajuste !== undefined)
    expect((await a.registro.de(id))?.ajuste).toEqual(OPUS)
  })
})

it('la ventana puede pedir una conversación de cualquier IA, y nada que no sea un id', () => {
  for (const id of ['falsa-1', '0199a1b2-c3d4-7e5f', 'codex:0199a1b2-c3d4', 'grabada:demo-1'])
    expect(IdConversacion.safeParse(id).success, id).toBe(true)
  for (const id of ['', '../otra', 'otra:1', 'codex:', 'codex:../x', 'codex:a:b'])
    expect(IdConversacion.safeParse(id).success, id).toBe(false)
})
