// PA-I20 (En paralelo, parte 7, etapa 4; T-339): en qué conversación sigue el chat de un proyecto cuando Iridium lo
// despierta, y qué se le cuenta a la nueva.
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { CambioConversacion, Entrada } from '../src/compartido/puente'
import { Conversaciones } from '../src/main/app/conversacion'
import { dondeSigue, loHablado, MENSAJE_RESUMIR, textoDelRelevo } from '../src/main/core/relevo'
import { AVISO_DETENIDA, conNovedades } from '../src/main/core/sesiones'
import { ArchivoSesiones } from '../src/main/infra/sesiones'
import { crearMotorFalso, type Motor, type OpcionesFalso } from '../src/main/motor/motor'

const MIN = 60_000
const T = 1_000 * MIN
const chat = (minutos: number, miles: number, mas = {}) => ({
  usados: miles * 1000,
  ultimoPedido: T - minutos * MIN,
  cacheMs: null,
  codex: false,
  aMedias: false,
  ...mas,
})

describe('dónde sigue', () => {
  it.each([
    [10, 50, 'sigue', 'sigue'],
    [54, 200, 'sigue', 'sigue'],
    [54, 201, 'resume', 'nueva'],
    [55, 100, 'sigue', 'sigue'],
    [55, 101, 'nueva', 'nueva'],
    [600, 300, 'nueva', 'nueva'],
  ])('a los %i minutos con %i mil tokens: Claude %s, Codex %s', (min, miles, claude, codex) => {
    expect(dondeSigue(chat(min, miles), T)).toBe(claude)
    expect(dondeSigue(chat(min, miles, { codex: true }), T)).toBe(codex)
  })
  it('si se cortó a medias o falta un dato, en la misma', () => {
    expect(dondeSigue(chat(600, 300, { aMedias: true }), T)).toBe('sigue')
    expect(dondeSigue(chat(600, 300, { usados: null }), T)).toBe('sigue')
    expect(dondeSigue(chat(600, 300, { ultimoPedido: null }), T)).toBe('sigue')
  })
  it('la de un encargo: vencida cambia aunque se haya cortado; viva, solo se achica entre una parte y otra', () => {
    for (const entrePartes of [true, false])
      for (const aMedias of [true, false]) {
        expect(dondeSigue(chat(55, 101, { aMedias }), T, { entrePartes })).toBe('nueva')
        expect(dondeSigue(chat(55, 100, { aMedias }), T, { entrePartes })).toBe('sigue')
        expect(dondeSigue(chat(54, 201, { aMedias }), T, { entrePartes })).toBe(
          entrePartes && !aMedias ? 'resume' : 'sigue',
        )
      }
  })
  it('una caché de cinco minutos vence antes', () => {
    expect(dondeSigue(chat(4, 150, { cacheMs: 5 * MIN }), T)).toBe('sigue')
    expect(dondeSigue(chat(5, 150, { cacheMs: 5 * MIN }), T)).toBe('nueva')
  })
})

const u = (texto: string) => ({ tipo: 'usuario' as const, texto, cuando: null })
const ia = (texto: string) => ({ tipo: 'ia' as const, texto, cuando: null })
const DESPIERTA = 'Iridium te despierta: terminó «La plaza».\nEste mensaje no lo escribió el usuario'

describe('el relevo', () => {
  it('lleva lo que escribió el usuario y la última respuesta a cada cosa, no lo de Iridium', () => {
    const dichos = loHablado([
      u(conNovedades('Haz la plaza', '- E-1 terminó')),
      ia('Miro'),
      ia('Repartida'),
      u(conNovedades(DESPIERTA, '- E-2')),
      ia('La plaza quedó'),
      u(MENSAJE_RESUMIR),
      u(`${AVISO_DETENIDA}\n\nAhora el arco`),
    ])
    expect(dichos).toEqual([
      { quien: 'usuario', texto: 'Haz la plaza' },
      { quien: 'ia', texto: 'Repartida' },
      { quien: 'ia', texto: 'La plaza quedó' },
      { quien: 'usuario', texto: 'Ahora el arco' },
    ])
  })
  it('solo lo último, recortado, y los encargos', () => {
    const dichos = loHablado(
      [1, 2, 3, 4, 5, 6].flatMap((n) => [u(`pedido ${n} ${'x'.repeat(3000)}`), ia(`respuesta ${n}.`)]),
    )
    const t = textoDelRelevo(dichos, '- E-9 «El arco»: trabajando.')
    expect(t).not.toContain('pedido 2')
    expect(t).toContain('pedido 3')
    expect(t).not.toContain('respuesta 3.')
    expect(t).toContain('respuesta 4.')
    expect(t).toContain('respuesta 6.')
    expect(t).toContain('E-9 «El arco»')
    expect(t.length).toBeLessThan(8000)
  })
})

describe('en la conversación', () => {
  let raiz: string
  let cambios: CambioConversacion[]
  let ahora: number
  const alfa = 'C:/Alfa'
  beforeEach(async () => {
    raiz = await mkdtemp(join(tmpdir(), 'iridium-pa20-'))
    cambios = []
    ahora = 0
  })
  afterEach(() => rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 }))

  const falso = (inicial: number, mas: OpcionesFalso = {}) =>
    crearMotorFalso({ pasoMs: 3, contexto: { inicial, maximo: 1_000_000 }, ...mas })
  const armar = (motor: Motor) =>
    new Conversaciones({
      motor,
      registro: new ArchivoSesiones(join(raiz, 'sesiones.json')),
      preguntas: async () => [],
      alCambio: (x) => cambios.push(x),
      ajuste: async () => ({ modelo: 'opus', esfuerzo: null }),
      nombreDelModelo: () => 'Opus',
      novedades: async () => ({ texto: '- E-1 terminó', dicho: async () => void contado++ }),
      enMarcha: async () => '- E-2 «El arco»: trabajando.',
      ahora: () => Date.now() + ahora,
    })
  let contado = 0
  const quieta = async (c: Conversaciones) => {
    const fin = Date.now() + 3000
    // Lo que se guarda al terminar va detrás.
    while (c.ocupadaEn(alfa)) {
      if (Date.now() > fin) throw new Error('No terminó')
      await new Promise((r) => setTimeout(r, 5))
    }
    await new Promise((r) => setTimeout(r, 40))
  }
  const hablar = async (c: Conversaciones, texto: string, despierta = false) => {
    expect(await c.seguir(alfa, { texto }, despierta ? { despierta: true } : {})).toBe(true)
    await quieta(c)
  }
  const forma = (es: readonly Entrada[]) =>
    es.flatMap((e) =>
      e.tipo === 'usuario'
        ? [e.texto]
        : e.tipo === 'desperto'
          ? ['desperto']
          : e.tipo === 'aviso'
            ? [e.clase]
            : [],
    )
  const enviados = async (m: Motor, id: string) =>
    (await m.mensajes(alfa, id)).flatMap((x) => (x.tipo === 'usuario' ? [x.texto] : []))

  it('vencida y pesada: sigue en una nueva, con lo anterior arriba, también al reabrir', async () => {
    const motor = falso(150_000)
    const c = armar(motor)
    await hablar(c, 'Haz la plaza')
    const vieja = c.idDe(alfa) as string
    ahora = 60 * MIN
    await hablar(c, DESPIERTA, true)
    const nueva = c.idDe(alfa) as string
    expect(nueva).not.toBe(vieja)
    expect(cambios.some((x) => x.reiniciar)).toBe(false)
    const [mensaje] = await enviados(motor, nueva)
    expect(mensaje).toMatch(/^Iridium te despierta/)
    for (const parte of ['E-1 terminó', 'El usuario: Haz la plaza', 'Tú: Listo', 'E-2 «El arco»'])
      expect(mensaje).toContain(parte)
    const antes = await c.abrir(alfa)
    expect(forma(antes.entradas)).toEqual(['Haz la plaza', 'nueva', 'desperto'])
    expect(antes.entradas.find((e) => e.tipo === 'aviso')).toMatchObject({
      texto: expect.stringContaining('conversación nueva con Opus'),
    })
    const otra = await armar(motor).abrir(alfa)
    expect(otra.id).toBe(nueva)
    expect(otra.titulo).toBe('Haz la plaza')
    expect(forma(otra.entradas)).toEqual(['Haz la plaza', 'nueva', 'desperto'])
    // Otra vez: lo que pidió el usuario sigue llegando, aunque esté dos conversaciones atrás.
    ahora = 120 * MIN
    await hablar(c, DESPIERTA, true)
    expect(c.idDe(alfa)).not.toBe(nueva)
    expect((await enviados(motor, c.idDe(alfa) as string))[0]).toContain('El usuario: Haz la plaza')
  })

  it('vencida y pesada, si le escribe el usuario, sigue en la suya', async () => {
    const c = armar(falso(300_000))
    await hablar(c, 'Hola')
    const id = c.idDe(alfa)
    ahora = 60 * MIN
    await hablar(c, 'Sigue')
    expect(c.idDe(alfa)).toBe(id)
  })

  it('viva y muy pesada: la resume y después le cuenta, sin que se vea el comando', async () => {
    const motor = falso(250_000)
    const c = armar(motor)
    await hablar(c, 'Haz la plaza')
    const id = c.idDe(alfa) as string
    contado = 0
    await hablar(c, DESPIERTA, true)
    expect(c.idDe(alfa)).toBe(id)
    const textos = await enviados(motor, id)
    expect(textos[1]).toBe(MENSAJE_RESUMIR)
    expect(textos[2]).toBe(conNovedades(DESPIERTA, '- E-1 terminó'))
    expect(textos).toHaveLength(3)
    expect(contado).toBe(1)
    expect(forma((await c.abrir(alfa)).entradas)).toEqual(['Haz la plaza', 'resumida', 'desperto'])
    expect(forma((await armar(motor).abrir(alfa)).entradas)).toEqual(['Haz la plaza', 'resumida', 'desperto'])
  })

  it('si el usuario la detiene o le escribe mientras se resume, no se le cuenta dos veces', async () => {
    const motor = falso(250_000, { pasoMs: 40 })
    const c = armar(motor)
    await hablar(c, 'Haz la plaza')
    const id = c.idDe(alfa) as string
    contado = 0
    await c.seguir(alfa, { texto: DESPIERTA }, { despierta: true })
    await c.seguir(alfa, { texto: 'Espera' })
    await quieta(c)
    expect((await enviados(motor, id)).filter((t) => t.includes('Iridium te despierta'))).toEqual([])
    expect(contado).toBe(1)

    const otro = falso(250_000, { pasoMs: 40 })
    const d = armar(otro)
    await hablar(d, 'Haz la plaza')
    contado = 0
    await d.seguir(alfa, { texto: DESPIERTA }, { despierta: true })
    await d.detener(alfa)
    await quieta(d)
    expect(contado).toBe(0)
    expect((await enviados(otro, d.idDe(alfa) as string)).at(-1)).toBe(MENSAJE_RESUMIR)
  })

  it('la que se cortó a medias sigue en la misma aunque cueste más, también al reabrir', async () => {
    const motor = falso(300_000)
    const c = armar(motor)
    await hablar(c, 'Haz la plaza y falla')
    const id = c.idDe(alfa) as string
    // La otra lo lee del disco: con la PC cargada, guardarlo tarda.
    await vi.waitFor(async () =>
      expect((await new ArchivoSesiones(join(raiz, 'sesiones.json')).de(id))?.ultimoEstado).toBe('error'),
    )
    ahora = 60 * MIN
    const otra = armar(motor)
    await hablar(otra, DESPIERTA, true)
    expect(otra.idDe(alfa)).toBe(id)
  })
})
