// T-258 (En paralelo): lanzar el enjambre es decir «tomá todo», así que no lo frenan los frenos que solo cuidan que no te
// pises con la IA; los que evitan que dos IA se pisen, sí. (1) «Lo usaste en los últimos 10 minutos» cuenta solo si lo
// tocaste después de lanzar (contestar sus preguntas antes ya no frena lo recién preparado); tu chat trabajando ahí sigue
// frenando. (2) El frente con su copia en paralelo abierta y quieta sigue su paso dentro de esa misma copia; con su IA
// trabajando, o el frente que choca con ella, espera. (3) El avance solo apagado en un proyecto se respeta.
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { AjusteAvance, UsoSuscripcion } from '../src/compartido/puente'
import { AvanceSolo, type CopiasDelAvance } from '../src/main/app/avance'
import { AJUSTE_AVANCE_INICIAL, type FrenteDelAvance, type PasoSolo } from '../src/main/core/avance'
import { frentesFueraDelAvance } from '../src/main/core/paralelo'
import { USADO_EN_IRIDIUM_MS, UsoDeIridium } from '../src/main/core/uso-iridium'
import { ArchivoArranques } from '../src/main/infra/arranques'
import { porQueNoVa } from '../src/renderer/secciones/proyectos/enjambre-textos'

const A_LAS_3 = new Date(2026, 11, 13, 15, 0).getTime()
const MIN = 60_000
const ALFA = 'C:\\P\\Alfa'
const COPIA_GALERIA = 'C:\\Datos\\copias\\galeria'

/** Alfa: Galería y Avisos no se tocan; Notas choca con Galería. */
const FRENTES: FrenteDelAvance[] = [
  { clave: 'galeria', toca: ['src/galeria', 'src/fotos'], choques: [{ clave: 'notas' }] },
  { clave: 'avisos', toca: ['src/avisos'], choques: [] },
  { clave: 'notas', toca: ['src/notas', 'src/fotos'], choques: [{ clave: 'galeria' }] },
]

const uso: UsoSuscripcion = {
  cincoHoras: { usado: 5, libera: A_LAS_3 + 3_600_000, agotada: false },
  semana: { usado: 20, libera: null, agotada: false },
  ritmo: null,
  leido: A_LAS_3,
}

const paso = (carpeta: string, proyecto = 'Alfa'): PasoSolo => ({
  ruta: `C:\\P\\${proyecto}`,
  proyecto,
  frente: carpeta,
  carpeta,
  texto: `Seguir ${carpeta}`,
  tamano: 'chico',
  linea: 9,
  enCurso: false,
  actualizado: A_LAS_3 - 86_400_000,
})

let dir: string
let n = 0
beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'iridium-t258-'))
})
afterEach(async () => {
  await rm(dir, { recursive: true, force: true })
})

function armar(o: {
  pasos: PasoSolo[]
  ajuste?: Partial<AjusteAvance>
  /** Cuándo tocaste cada proyecto en Iridium (como `UsoDeIridium`). */
  tocado?: Record<string, number>
  apagados?: string[]
  /** Las copias abiertas de Alfa (de antes del enjambre). */
  copias?: { frente: string; carpeta: string }[]
}) {
  let ahora = A_LAS_3
  const trabajando = new Set<string>()
  const arrancados: { lugar: string; texto: string | null }[] = []
  const abiertas: string[] = []
  const copiasAbiertas = (o.copias ?? []).map((c) => ({ proyecto: ALFA, ...c }))
  const usoIridium = new UsoDeIridium(A_LAS_3)
  for (const [ruta, cuando] of Object.entries(o.tocado ?? {})) usoIridium.abrir(ruta, cuando)
  usoIridium.abrir(null)
  const copias: CopiasDelAvance = {
    frentes: async () => FRENTES,
    pueden: async () => new Set(FRENTES.map((f) => f.clave)),
    abrir: async (proyecto, frente) => {
      const carpeta = `C:\\Datos\\copias\\${frente}-nueva`
      abiertas.push(frente)
      copiasAbiertas.push({ proyecto, frente, carpeta })
      return carpeta
    },
    cerrar: async () => {},
  }
  const a = new AvanceSolo({
    // El avance solo apagado: solo el enjambre toma.
    ajuste: async () => ({ ...AJUSTE_AVANCE_INICIAL, prendido: false, enjambre: 4, ...o.ajuste }),
    apagados: async () => ({ proyectos: o.apagados ?? [], frentes: [] }),
    usoActual: () => uso,
    leerUso: async () => uso,
    bandeja: async () => [],
    pasos: async () => o.pasos,
    enMarcha: () => [...trabajando],
    usadoEnIridium: (ruta, desde) => usoIridium.usadoEnIridium(ruta, ahora, desde ?? null),
    paralelo: async () => ({
      trabajando: copiasAbiertas.filter((c) => trabajando.has(c.carpeta)).map((c) => c.proyecto),
      frentes: [ALFA].map((ruta) => ({
        ruta,
        carpetas: frentesFueraDelAvance(
          FRENTES,
          copiasAbiertas.map((c) => c.frente),
        ),
      })),
      quietas: copiasAbiertas
        .filter((c) => !trabajando.has(c.carpeta))
        .map((c) => ({ ruta: c.proyecto, frente: c.frente, carpeta: c.carpeta })),
    }),
    copias,
    sesionLista: async () => true,
    arrancar: async (lugar, _m, texto) => {
      arrancados.push({ lugar, texto })
      trabajando.add(lugar)
    },
    archivo: new ArchivoArranques(join(dir, `arranques-${++n}.json`)),
    segundosSinUsar: () => 0,
    ahora: () => ahora,
  })
  return {
    a,
    arrancados,
    abiertas,
    trabajando,
    usoIridium,
    pasar: (ms = MIN) => {
      ahora += ms
    },
    ahora: () => ahora,
  }
}

describe('«lo usaste en los últimos 10 minutos» (T-258 › 1)', () => {
  it('cuenta solo lo tocado desde `desde`', () => {
    const u = new UsoDeIridium(A_LAS_3)
    u.abrir(ALFA, A_LAS_3)
    expect(u.usadoEnIridium(ALFA, A_LAS_3 + MIN)).toBe(true)
    expect(u.usadoEnIridium(ALFA, A_LAS_3 + MIN, A_LAS_3 + 1)).toBe(false)
    expect(u.usadoEnIridium(ALFA, A_LAS_3 + MIN, A_LAS_3)).toBe(true)
    expect(u.usadoEnIridium(ALFA, A_LAS_3 + USADO_EN_IRIDIUM_MS)).toBe(false)
  })

  it('el proyecto que tocaste antes de lanzar (contestaste sus preguntas) lo toma el enjambre en su carpeta', async () => {
    const m = armar({ pasos: [paso('avisos')], tocado: { [ALFA]: A_LAS_3 - 2 * MIN } })
    // El cartel ya lo muestra como que va, en la carpeta.
    const v = await m.a.vista()
    expect(v.proyectos.find((p) => p.nombre === 'Alfa')?.candidatos[0]).toMatchObject({
      motivo: null,
      enCopia: false,
    })
    await m.a.enjambre(true)
    await m.a.mirar()
    expect(m.arrancados).toEqual([{ lugar: ALFA, texto: expect.stringContaining('«Seguir avisos»') }])
  })

  it('el avance de siempre (sin enjambre) lo sigue respetando', async () => {
    const m = armar({
      pasos: [paso('avisos')],
      ajuste: { prendido: true },
      tocado: { [ALFA]: A_LAS_3 - 2 * MIN },
    })
    await m.a.mirar()
    expect(m.arrancados).toEqual([])
  })

  it('si lo volvés a tocar después de lanzar, desde ahí lo suelta: su carpeta no se toca', async () => {
    const m = armar({ pasos: [paso('avisos', 'Alfa'), paso('avisos', 'Beta')] })
    await m.a.enjambre(true)
    m.pasar()
    m.usoIridium.abrir(ALFA, m.ahora())
    await m.a.mirar()
    // Beta va en su carpeta; Alfa, en una copia aparte (su carpeta es tuya).
    expect(m.arrancados.map((x) => x.lugar)).toEqual(
      expect.arrayContaining(['C:\\P\\Beta', 'C:\\Datos\\copias\\avisos-nueva']),
    )
    expect(m.arrancados.map((x) => x.lugar)).not.toContain(ALFA)
  })

  it('tu chat trabajando en la carpeta sigue frenando lo de la carpeta', async () => {
    const m = armar({ pasos: [paso('avisos')], ajuste: { frentesEnParalelo: false } })
    m.trabajando.add(ALFA)
    await m.a.enjambre(true)
    await m.a.mirar()
    expect(m.arrancados).toEqual([])
  })
})

describe('el frente con su copia abierta (T-258 › 2)', () => {
  it('con la copia quieta, el paso sigue en esa misma copia, sin abrir otra', async () => {
    const m = armar({
      pasos: [paso('galeria')],
      copias: [{ frente: 'galeria', carpeta: COPIA_GALERIA }],
    })
    const v = await m.a.vista()
    expect(v.proyectos.find((p) => p.nombre === 'Alfa')?.candidatos[0]).toMatchObject({
      motivo: null,
      enCopia: true,
    })
    await m.a.enjambre(true)
    await m.a.mirar()
    expect(m.arrancados).toEqual([
      { lugar: COPIA_GALERIA, texto: expect.stringContaining('«Seguir galeria»') },
    ])
    expect(m.abiertas).toEqual([])
  })

  it('con la IA de la copia trabajando, espera; el frente que choca con ella, también', async () => {
    const m = armar({
      pasos: [paso('galeria'), paso('notas')],
      copias: [{ frente: 'galeria', carpeta: COPIA_GALERIA }],
    })
    m.trabajando.add(COPIA_GALERIA)
    const v = await m.a.vista()
    const alfa = v.proyectos.find((p) => p.nombre === 'Alfa')?.candidatos ?? []
    expect(alfa.map((c) => c.motivo)).toEqual(['copia-abierta', 'copia-abierta'])
    expect(porQueNoVa(alfa[0] as (typeof alfa)[number])).toContain('una IA trabajando')
    await m.a.enjambre(true)
    await m.a.mirar()
    expect(m.arrancados).toEqual([])
  })

  it('con la copia quieta, el frente que choca con ella sigue esperando', async () => {
    const m = armar({
      pasos: [paso('notas')],
      copias: [{ frente: 'galeria', carpeta: COPIA_GALERIA }],
    })
    await m.a.enjambre(true)
    await m.a.mirar()
    expect(m.arrancados).toEqual([])
  })

  it('el avance de siempre (sin enjambre) no la usa', async () => {
    const m = armar({
      pasos: [paso('galeria')],
      ajuste: { prendido: true },
      copias: [{ frente: 'galeria', carpeta: COPIA_GALERIA }],
    })
    await m.a.mirar()
    expect(m.arrancados).toEqual([])
  })
})

describe('el avance solo apagado (T-258 › 3)', () => {
  it('se respeta también con el enjambre', async () => {
    const m = armar({ pasos: [paso('avisos')], apagados: [ALFA] })
    await m.a.enjambre(true)
    await m.a.mirar()
    expect(m.arrancados).toEqual([])
  })
})
