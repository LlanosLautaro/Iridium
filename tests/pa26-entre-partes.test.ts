// PA-I26 (En paralelo, parte 7; T-339): la conversación de un frente, entre una parte y otra de su encargo, sigue, se
// resume o pasa a otra con la misma regla que la del chat del proyecto (PA-I20). Con la caché vencida, vuelva por lo que
// vuelva (D-422).
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Entrada } from '../src/compartido/puente'
import { Conversaciones } from '../src/main/app/conversacion'
import { leerDespertar } from '../src/main/core/director'
import {
  type Aviso,
  dejar,
  type Encargo,
  empezarADar,
  empezo,
  entrePartes,
  leerEncargos,
  pedir,
  type Recurso,
  SIN_ENCARGOS,
  turnoDado,
} from '../src/main/core/encargos'
import {
  esDeEncargos,
  leerBorrador,
  leerDeEncargos,
  mensajeDeAvisos,
  mensajeDeEncargo,
  mensajeDeParte,
  mensajeParaSeguir,
  mensajeRetomar,
} from '../src/main/core/encargos-textos'
import { loHablado, MENSAJE_RESUMIR_FRENTE } from '../src/main/core/relevo'
import { ArchivoSesiones } from '../src/main/infra/sesiones'
import { crearMotorFalso, type Motor } from '../src/main/motor/motor'

const MIN = 60_000
const P = 'C:/Alfa'
const q = { proyecto: P, encargo: 'E-1' }

function trabajando() {
  const b = leerBorrador(
    { frente: 'armas', titulo: 'La pistola', lograr: 'Que dispare', comprobar: 'Abrirlo', cambia: ['src'] },
    P,
  )
  const r = dejar(SIN_ENCARGOS, b, 1)
  if (!r.ok) throw new Error(r.falta.join())
  return empezo(r.datos, 'E-1', { copia: 'C:/copia', chat: 'c1' }, 2)
}
const recibe = (d: ReturnType<typeof trabajando>, turnos: Recurso[], contesto = false) => {
  const r = pedir(d, q, turnos, 3)
  if (!r.ok) throw new Error(r.falta.join())
  return turnoDado(empezarADar(r.datos, q, 4), q, contesto, 5)
}
const suyo = (d: ReturnType<typeof trabajando>) => d.encargos[0] as Encargo

describe('cuándo terminó una parte', () => {
  it('al recibir la carpeta que esperaba, también después de reabrir Iridium', () => {
    const d = recibe(trabajando(), ['carpeta'])
    expect(entrePartes(d, suyo(d))).toBe(true)
    const leido = leerEncargos(JSON.stringify(d))
    expect(entrePartes(leido, suyo(leido))).toBe(true)
  })
  it('no si solo recibe el motor, si vuelve por otra cosa o si algo suyo sigue corriendo', () => {
    const conCarpeta = recibe(trabajando(), ['carpeta'], true)
    expect(entrePartes(conCarpeta, suyo(conCarpeta))).toBe(false)
    const motor = recibe(conCarpeta, ['motor'])
    expect(suyo(motor).avisos).toHaveLength(1)
    expect(entrePartes(motor, suyo(motor))).toBe(false)

    const d = recibe(trabajando(), ['carpeta'])
    for (const por of ['programa', 'negado', 'cerrar', 'soltar'] as const)
      expect(entrePartes(d, { ...suyo(d), avisos: [...suyo(d).avisos, { por }] })).toBe(false)
    expect(entrePartes(d, { ...suyo(d), estado: 'cola', cortado: true })).toBe(false)
    const programa = {
      pid: 1,
      nacio: 1,
      hijos: [],
      orden: 'probar',
      carpeta: 'C:/copia',
      ...q,
      turno: 'pruebas' as const,
      salida: '',
    }
    expect(entrePartes({ ...d, programas: [programa] }, suyo(d))).toBe(false)
  })
})

it('para seguir en otra conversación recibe su encargo, si tiene la carpeta y lo que sigue corriendo', () => {
  const sin = trabajando()
  expect(mensajeParaSeguir(suyo(sin), sin)).toMatch(/Que dispare[\s\S]*- No tienes la carpeta del proyecto/)
  const con = recibe(sin, ['carpeta'], true)
  const programa = { pid: 1, nacio: 1, hijos: [], orden: 'probar', carpeta: P, ...q, salida: '' }
  const texto = mensajeParaSeguir(suyo(con), { ...con, programas: [{ ...programa, turno: 'motor' }] })
  expect(texto).toContain('- Tienes la carpeta del proyecto')
  expect(texto).toContain('- Sigue corriendo «probar»')
})

it('lo que Iridium le escribe a un frente no pasa por escrito por el usuario', () => {
  const e = suyo(trabajando())
  const avisos: Aviso[] = (['turno', 'programa', 'negado', 'soltar', 'cerrar'] as const).map((por) => ({
    por,
    detalle: 'algo',
  }))
  const suyos = [
    mensajeDeEncargo(e, { proyecto: P }),
    mensajeRetomar(e, true, P),
    mensajeRetomar(e, false, P),
    ...avisos.map((a) => mensajeDeAvisos(e, [a], P)),
  ]
  for (const t of suyos) expect(esDeEncargos(t), t).toBe(true)
  for (const t of [
    'Terminó «La plaza», mira',
    'El usuario abrió la puerta',
    'Encargo nuevo: el arco',
    'Encargo E-1: cambia el color',
  ])
    expect(esDeEncargos(t), t).toBe(false)
  const parte = mensajeDeParte({ ...e, avisos: [{ por: 'turno', parte: true }] }, P)
  expect(leerDespertar(parte)).toBe('Iridium le contó a la IA: ya puede entrar a la carpeta del proyecto')
  expect(
    loHablado([...suyos, parte].map((texto) => ({ tipo: 'usuario' as const, texto, cuando: null }))),
  ).toEqual([])
})

it('cada uno se cuenta en una línea, con el mensaje entero aparte (T-360)', () => {
  const e = suyo(trabajando())
  const linea = (t: string) => leerDeEncargos(t)?.linea
  const aviso = (por: Aviso['por'], detalle?: string) =>
    mensajeDeAvisos(e, [{ por, ...(detalle ? { detalle } : {}) }], P)
  const encargo = mensajeDeEncargo(e, { proyecto: P })
  expect(leerDeEncargos(encargo)).toEqual({
    linea: `Iridium le dio a la IA el encargo «${e.titulo}»`,
    entero: encargo,
  })
  // Perdió su conversación: el encargo entero y, detrás, lo que se le iba a decir.
  const otraVez = `${mensajeDeEncargo(e, { proyecto: P, sigue: true })}\n\n${aviso('turno')}`
  expect(linea(otraVez)).toBe(`Iridium le volvió a dar a la IA el encargo «${e.titulo}»`)
  const cuenta = (x: string) => `Iridium le contó a la IA: ${x}`
  expect(linea(aviso('turno'))).toBe(cuenta('ya puede entrar a la carpeta del proyecto'))
  expect(linea(aviso('programa', 'probar todo'))).toBe(cuenta('terminó «probar todo»'))
  expect(linea(aviso('negado', 'a.ts choca. Lo cambió otro'))).toBe(
    cuenta('no se le pudo dar la carpeta: a.ts choca. Lo cambió otro'),
  )
  expect(linea(aviso('soltar', 'Unreal'))).toBe(cuenta('abriste Unreal y tiene que soltar la carpeta'))
  expect(linea(aviso('cerrar'))).toBe(cuenta(`respondió sin cerrar el encargo ${e.id}`))
  const parte = mensajeDeParte({ ...e, avisos: [{ por: 'turno', parte: true }] }, P)
  expect(leerDeEncargos(parte)).toEqual({
    linea: cuenta('ya puede entrar a la carpeta del proyecto'),
    entero: aviso('turno'),
  })
  // Varios a la vez, en su orden.
  expect(linea(`${mensajeRetomar(e, true, P)}\n\n${aviso('programa', 'probar')}`)).toBe(
    cuenta(`el encargo ${e.id} se cortó y tiene que seguirlo; terminó «probar»`),
  )
  expect(leerDeEncargos('Que sea turquesa')).toBeNull()
})

describe('en su conversación', () => {
  let raiz: string
  let ahora: number
  const copia = 'C:/copia'
  const ENCARGO =
    'Encargo E-1: La pistola (frente armas, `docs/modulos/armas/`).\n\n## Qué lograr\nQue dispare'
  const PARTE =
    'Iridium te despierta: ya puede entrar a la carpeta del proyecto.\nEste mensaje no lo escribió el usuario.'
  const PROGRAMA = 'Terminó «probar». Mira cómo salió con `correr`, sin orden.'
  beforeEach(async () => {
    raiz = await mkdtemp(join(tmpdir(), 'iridium-pa26-'))
    ahora = 0
  })
  afterEach(() => rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 }))

  const abiertas: (string | null | undefined)[] = []
  const falso = (inicial: number): Motor => {
    const m = crearMotorFalso({ pasoMs: 3, contexto: { inicial, maximo: 1_000_000 } })
    return {
      ...m,
      abrir: (o, al) => {
        abiertas.push(o.ajuste?.modelo)
        return m.abrir(o, al)
      },
    }
  }
  const armar = (motor: Motor) =>
    new Conversaciones({
      motor,
      registro: new ArchivoSesiones(join(raiz, 'sesiones.json')),
      preguntas: async () => [],
      alCambio: () => {},
      ajuste: async () => ({ modelo: 'haiku', esfuerzo: null }),
      nombreDelModelo: (a) => a.modelo ?? '',
      ahora: () => Date.now() + ahora,
    })
  const mandar = async (
    c: Conversaciones,
    texto: string,
    mas: { nueva?: true; encargo?: string; entrePartes?: boolean } = {},
  ) => {
    const { nueva, ...sigue } = mas
    const salio = await c.seguir(copia, nueva ? { nueva, texto } : { texto }, {
      motivo: 'avance',
      paso: 'La pistola',
      frente: 'armas',
      modelo: 'opus',
      ia: 'claude',
      ...(nueva ? { arranque: Date.now() } : {}),
      ...sigue,
    })
    expect(salio).toBe(true)
    const trabaja = c.avanzando().map((x) => x.paso)
    const fin = Date.now() + 3000
    while (c.ocupadaEn(copia)) {
      if (Date.now() > fin) throw new Error('No terminó')
      await new Promise((r) => setTimeout(r, 5))
    }
    await new Promise((r) => setTimeout(r, 40))
    return trabaja
  }
  const forma = (es: readonly Entrada[]) =>
    es.flatMap((e) =>
      e.tipo === 'usuario'
        ? ['usuario']
        : e.tipo === 'desperto'
          ? [e.tipo]
          : e.tipo === 'aviso'
            ? [e.clase]
            : [],
    )
  const enviados = async (m: Motor, id: string) =>
    (await m.mensajes(copia, id)).flatMap((x) => (x.tipo === 'usuario' ? [x.texto] : []))

  it('vencida y pesada: sigue en otra con su encargo entero, el mismo modelo y como avance solo', async () => {
    const motor = falso(150_000)
    const c = armar(motor)
    await mandar(c, ENCARGO, { nueva: true })
    const vieja = c.idDe(copia)
    await c.seguir(copia, { texto: 'Que sea turquesa' })
    while (c.ocupadaEn(copia)) await new Promise((r) => setTimeout(r, 5))
    await new Promise((r) => setTimeout(r, 40))
    ahora = 60 * MIN
    abiertas.length = 0
    expect(await mandar(c, PARTE, { encargo: ENCARGO, entrePartes: true })).toEqual(['La pistola'])
    const nueva = c.idDe(copia) as string
    expect(nueva).not.toBe(vieja)
    expect(abiertas).toEqual(['opus'])
    const [mensaje, ...mas] = await enviados(motor, nueva)
    expect(mas).toEqual([])
    expect(mensaje).toMatch(/^Iridium te despierta/)
    for (const x of ['Que dispare', 'mira en git', 'El usuario: Que sea turquesa', 'Tú: '])
      expect(mensaje).toContain(x)
    expect(mensaje).not.toContain('El usuario: Encargo')
    const vista = ['desperto', 'usuario', 'nueva', 'desperto']
    const antes = await c.abrir(copia)
    expect(forma(antes.entradas)).toEqual(vista)
    expect(antes.entradas.find((e) => e.tipo === 'aviso')).toMatchObject({
      texto: expect.stringContaining('conversación nueva con opus'),
    })
    // Con la PC cargada, lo que se guarda al terminar tarda un poco más.
    const otra = await vi.waitFor(async () => {
      const reabierta = armar(motor)
      expect(forma((await reabierta.abrir(copia)).entradas)).toEqual(vista)
      // Al mirarla de nuevo conserva su título (lo encontró el evaluador de T-360).
      return reabierta.abrir(copia)
    }, 5000)
    expect(otra.id).toBe(nueva)
    // Terminado el encargo, su pestaña la muestra entera, con el título de la primera.
    const leida = await armar(motor).leerDeCopia('C:/Alfa', { nombre: 'Armas', carpeta: copia })
    expect(forma(leida?.entradas ?? [])).toEqual(vista)
    expect(leida?.titulo).toBe(otra.titulo)
    expect(leida?.titulo).toBe('Encargo E-1: La pistola')
  })

  it('viva y muy pesada: la resume, con lo del encargo, y después le avisa', async () => {
    const motor = falso(250_000)
    const c = armar(motor)
    await mandar(c, ENCARGO, { nueva: true })
    const id = c.idDe(copia) as string
    await mandar(c, PARTE, { encargo: ENCARGO, entrePartes: true })
    expect(c.idDe(copia)).toBe(id)
    expect(await enviados(motor, id)).toEqual([ENCARGO, MENSAJE_RESUMIR_FRENTE, PARTE])
    expect(forma((await c.abrir(copia)).entradas)).toEqual(['desperto', 'resumida', 'desperto'])
  })

  it.each([
    ['vencida y liviana', 50_000, 60],
    ['viva y muy pesada, a mitad de una parte', 300_000, 0],
  ])('%s: sigue en la suya, sin resumirla', async (_, tokens, minutos) => {
    const motor = falso(tokens)
    const c = armar(motor)
    await mandar(c, ENCARGO, { nueva: true })
    const id = c.idDe(copia) as string
    ahora = minutos * MIN
    await mandar(c, PROGRAMA, { encargo: ENCARGO })
    expect(c.idDe(copia)).toBe(id)
    expect(await enviados(motor, id)).toEqual([ENCARGO, PROGRAMA])
  })

  it('vencida y pesada, a mitad de una parte: sigue en otra, también al reabrir Iridium', async () => {
    const motor = falso(150_000)
    let c = armar(motor)
    await mandar(c, ENCARGO, { nueva: true })
    for (const reabre of [false, true]) {
      const vieja = c.idDe(copia)
      ahora += 60 * MIN
      if (reabre) c = armar(motor)
      await mandar(c, PROGRAMA, { encargo: ENCARGO })
      const nueva = c.idDe(copia) as string
      expect(nueva).not.toBe(vieja)
      const [mensaje] = await enviados(motor, nueva)
      expect(mensaje).toMatch(/^Terminó «probar»/)
      for (const x of ['Que dispare', 'mira en git', 'Tú: ']) expect(mensaje).toContain(x)
      // En la lista, las que siguen a otra se llaman como la primera.
      for (const x of await c.lista(copia)) expect(x.titulo).toBe('Encargo E-1: La pistola')
      // Se ve igual al momento que al reabrir, sin lo que recibió la conversación nueva (T-360).
      for (const cual of [c, armar(motor)]) {
        const ultima = (await cual.abrir(copia)).entradas.findLast((e) => e.tipo === 'desperto')
        expect(ultima).toMatchObject({
          texto: 'Iridium le contó a la IA: terminó «probar»',
          cuando: expect.any(Number),
          entero: { texto: PROGRAMA },
        })
      }
    }
  })
})
