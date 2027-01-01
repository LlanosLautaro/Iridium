// T-448 (D-481): la memoria completa se prende por conversación; lo demás sigue con lo normal.
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { CambioConversacion } from '../src/compartido/puente'
import { Conversaciones } from '../src/main/app/conversacion'
import { MENSAJE_RESUMIR } from '../src/main/core/relevo'
import { ArchivoSesiones } from '../src/main/infra/sesiones'
import { crearMotorFalso, type MemoriaModelo, type Motor } from '../src/main/motor/motor'
import { agentesDeSesion, esErrorDeMemoria, tonoDeSesion } from '../src/main/motor/sdk'
import { quieta } from './ayuda-conversaciones'

const NORMAL = 400_000
const MAXIMO = 1_000_000
const MEMORIA: MemoriaModelo = { normal: NORMAL, maximo: MAXIMO }
const alfa = 'C:/Alfa'
const copia = 'C:/copias/Alfa/arco'

let raiz: string
let cambios: CambioConversacion[]
let abiertas: [string, MemoriaModelo | null][]
let modelo: string | null
beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-t448-'))
  cambios = []
  abiertas = []
  modelo = 'opus'
})
afterEach(() => rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 }))

const falso = (inicial: number, pasoMs = 2) =>
  crearMotorFalso({
    pasoMs,
    contexto: { inicial, maximo: NORMAL, limite: MAXIMO },
    alMemoria: (carpeta, m) => abiertas.push([carpeta, m]),
  })
const armar = (motor: Motor) =>
  new Conversaciones({
    motor,
    registro: new ArchivoSesiones(join(raiz, 'sesiones.json')),
    preguntas: async () => [],
    alCambio: (x) => cambios.push(x),
    ajuste: async () => ({ modelo, esfuerzo: null }),
    proyectoDeCopia: (ruta) => (ruta === copia ? alfa : null),
  })
async function hablar(c: Conversaciones, texto: string, nueva = false, ruta = alfa) {
  expect(await c.seguir(ruta, { texto, ...(nueva ? { nueva } : {}) })).toBe(true)
  await quieta(c, ruta)
  return c.idDe(ruta) as string
}
const maximo = async (c: Conversaciones) => (await c.abrir(alfa)).contexto?.maximo
const resumida = async (c: Conversaciones) =>
  (await c.abrir(alfa)).entradas.some((e) => e.tipo === 'aviso' && e.clase === 'resumida')

describe('la memoria de cada conversación', () => {
  it('apagada se resume a lo normal; prendida pasa de ahí sin resumirse', async () => {
    const c = armar(falso(370_000))
    await hablar(c, 'Uno')
    await hablar(c, 'Dos')
    expect(await resumida(c)).toBe(true)

    const d = armar(falso(370_000))
    const id = await hablar(d, 'Uno')
    expect(await d.memoria(alfa, id, modelo)).toEqual({ ...MEMORIA, completa: false })
    await d.ponerMemoria(alfa, id, modelo, true)
    expect((await d.abrir(alfa)).contexto).toMatchObject({ maximo: MAXIMO, porcentaje: 40 })
    await hablar(d, 'Dos')
    await hablar(d, 'Tres')
    expect(await resumida(d)).toBe(false)
    expect((await d.abrir(alfa)).contexto).toMatchObject({ usados: 460_000, maximo: MAXIMO })
    expect(abiertas.at(-1)).toEqual([alfa, MEMORIA])

    // Apagarla con más de lo normal: se resume en el próximo mensaje.
    await d.ponerMemoria(alfa, id, modelo, false)
    expect((await d.abrir(alfa)).contexto).toMatchObject({ usados: 460_000, maximo: NORMAL })
    await hablar(d, 'Cuatro')
    expect(await resumida(d)).toBe(true)
  })

  it('una nueva la trae apagada, cada una muestra su máximo, y queda al reabrir Iridium', async () => {
    const motor = falso(100_000)
    const c = armar(motor)
    const una = await hablar(c, 'Una')
    await c.ponerMemoria(alfa, una, modelo, true)
    const otra = await hablar(c, 'Otra', true)
    expect(abiertas.at(-1)).toEqual([alfa, null])
    expect(await maximo(c)).toBe(NORMAL)
    await c.elegir(alfa, una)
    expect(await maximo(c)).toBe(MAXIMO)

    const despues = armar(motor)
    await despues.elegir(alfa, una)
    expect(await despues.memoria(alfa, una, modelo)).toMatchObject({ completa: true })
    expect(await maximo(despues)).toBe(MAXIMO)
    expect(await despues.memoria(alfa, otra, modelo)).toMatchObject({ completa: false })
    await hablar(despues, 'Sigue')
    expect(abiertas.at(-1)).toEqual([alfa, MEMORIA])
  })

  it('cambiada mientras trabaja, la cuenta pasa al máximo nuevo cuando termina', async () => {
    const c = armar(falso(100_000, 20))
    const id = await hablar(c, 'Uno')
    await c.seguir(alfa, { texto: 'Dos' })
    await c.ponerMemoria(alfa, id, modelo, true)
    await quieta(c, alfa)
    await expect.poll(() => maximo(c)).toBe(MAXIMO)
  })

  it('un frente y el avance solo van siempre con lo normal y no la ofrecen', async () => {
    const c = armar(falso(100_000))
    const id = await hablar(c, 'Uno')
    await c.ponerMemoria(alfa, id, modelo, true)
    const deFrente = await hablar(c, 'Encargo', false, copia)
    expect(abiertas.at(-1)).toEqual([copia, null])
    expect(await c.memoria(copia, deFrente, modelo)).toBeNull()
    expect(await c.ponerMemoria(copia, deFrente, modelo, true)).toBeNull()

    await c.seguir(alfa, { nueva: true, texto: 'Avance' }, { arranque: Date.now(), motivo: 'avance' })
    await quieta(c, alfa)
    expect(abiertas.at(-1)).toEqual([alfa, null])
    expect(await c.memoria(alfa, c.idDe(alfa) as string, modelo)).toBeNull()
  })

  it('no sale con un modelo que no llega a más, ni con Codex', async () => {
    const c = armar(falso(100_000))
    const id = await hablar(c, 'Uno')
    expect(await c.memoria(alfa, id, 'haiku')).toBeNull()
    expect(await c.memoria(alfa, 'codex:1', 'codex:gpt-falso')).toBeNull()
  })

  it('al pasar a un modelo que no llega a más, la cuenta dice el suyo; al volver, el completo', async () => {
    const c = armar(falso(430_000))
    const id = await hablar(c, 'Uno')
    await c.ponerMemoria(alfa, id, modelo, true)
    expect(await maximo(c)).toBe(MAXIMO)
    await c.recordar(alfa, id, { modelo: 'haiku', esfuerzo: null })
    expect(await maximo(c)).toBe(NORMAL)
    await c.recordar(alfa, id, { modelo: 'opus', esfuerzo: null })
    expect(await maximo(c)).toBe(MAXIMO)
  })

  it('con la caché viva y más de 200 mil, al despertarla no la resume; con lo normal, sí', async () => {
    for (const completa of [true, false]) {
      const motor = falso(250_000)
      const c = armar(motor)
      const id = await hablar(c, 'Uno')
      await c.ponerMemoria(alfa, id, modelo, completa)
      await c.seguir(alfa, { texto: 'Iridium te despierta: terminó «Uno».\nNada' }, { despierta: true })
      await quieta(c, alfa)
      const mandados = (await motor.mensajes(alfa, id)).flatMap((m) =>
        m.tipo === 'usuario' ? [m.texto] : [],
      )
      expect(mandados.includes(MENSAJE_RESUMIR)).toBe(!completa)
    }
  })

  it('si el plan no deja pasar de lo normal, vuelve a lo normal y lo dice; antes de ahí, no', async () => {
    for (const [inicial, vuelve] of [
      [370_000, true],
      [100_000, false],
    ] as const) {
      const c = armar(falso(inicial))
      const id = await hablar(c, 'Uno', true)
      await c.ponerMemoria(alfa, id, modelo, true)
      await hablar(c, 'sin plan')
      if (vuelve) await expect.poll(async () => (await c.memoria(alfa, id, modelo))?.completa).toBe(false)
      expect(await c.memoria(alfa, id, modelo)).toMatchObject({ completa: !vuelve })
      const dicho = (await c.abrir(alfa)).entradas.some(
        (e) => e.tipo === 'aviso' && e.texto.includes('volvió a lo normal'),
      )
      expect(dicho).toBe(vuelve)
      expect(await maximo(c)).toBe(vuelve ? NORMAL : MAXIMO)
    }
  })
})

describe('lo que recibe Claude Code', () => {
  it('el tono y la memoria van juntos, cada modelo con la suya', () => {
    expect(tonoDeSesion('Explanatory', MEMORIA, ['claude-opus-5-6'])).toEqual({
      settings: {
        outputStyle: 'Explanatory',
        modelSettings: { 'claude-opus-5-6': { autoCompactWindow: MAXIMO } },
      },
    })
    expect(tonoDeSesion('Explanatory')).toEqual({ settings: { outputStyle: 'Explanatory' } })
  })

  it('los agentes del evaluador siguen con lo normal', () => {
    expect(agentesDeSesion()).toEqual({})
    const { agents } = agentesDeSesion(MEMORIA)
    for (const a of ['general-purpose', 'claude']) expect(agents?.[a]?.autoCompactWindow).toBe(NORMAL)
  })

  it('un error del plan cuenta; la ventana de uso agotada y una falla cualquiera, no', () => {
    expect(esErrorDeMemoria('billing_error', null, false)).toBe(true)
    expect(esErrorDeMemoria(null, 'Extra usage is required for 1M context', false)).toBe(true)
    expect(esErrorDeMemoria('rate_limit', null, true)).toBe(false)
    expect(esErrorDeMemoria('server_error', 'Internal error', false)).toBe(false)
  })
})
