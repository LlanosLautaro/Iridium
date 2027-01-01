// PA-I10 (En paralelo, parte 5; T-197, D-284): el enjambre. **Enjambre ahora** lanza el avance solo en el momento, sin
// esperar «Cuándo» (apagado, fuera de horario, con el usuario usando Iridium), hasta su tope y no uno por minuto; respeta
// el uso que deja libre, el proyecto que el usuario usa y lo apagado; la revisión no espera el día; termina solo cuando no
// queda nada, y su ✕ lo termina sin cortar lo que trabaja.
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { AjusteAvance, EstadoEnjambre, UsoSuscripcion } from '../src/compartido/puente'
import { AvanceSolo, type CopiasDelAvance, ESPERA_COPIA_MS } from '../src/main/app/avance'
import {
  AJUSTE_AVANCE_INICIAL,
  ajusteDelEnjambre,
  type FrenteDelAvance,
  lugarDe,
  type PasoSolo,
  type RevisionSola,
  TEXTO_REVISION,
} from '../src/main/core/avance'
import { ArchivoArranques } from '../src/main/infra/arranques'
import { AjusteAvance as EsquemaAvance } from '../src/main/infra/config'

const MIN = 60_000
const A_LAS_3 = new Date(2026, 11, 5, 15, 0).getTime()

describe('el ajuste del enjambre (D-284)', () => {
  it('de entrada 4, de 1 a 6, y un config.json de antes queda en 4', () => {
    expect(AJUSTE_AVANCE_INICIAL.enjambre).toBe(4)
    const { enjambre: _, ...viejo } = AJUSTE_AVANCE_INICIAL
    expect(EsquemaAvance.parse(viejo).enjambre).toBe(4)
    expect(EsquemaAvance.parse({ ...viejo, enjambre: 6 }).enjambre).toBe(6)
    expect(() => EsquemaAvance.parse({ ...viejo, enjambre: 7 })).toThrow()
    expect(() => EsquemaAvance.parse({ ...viejo, enjambre: 0 })).toThrow()
  })

  it('no espera «Cuándo» y va hasta su tope; lo demás, como está', () => {
    const a: AjusteAvance = {
      ...AJUSTE_AVANCE_INICIAL,
      prendido: false,
      horario: { desde: '23:00', hasta: '07:00' },
      soloSinUsar: true,
      aLaVez: 1,
      libre: 20,
      semana: 80,
      tamanos: ['chico'],
      enjambre: 5,
    }
    expect(ajusteDelEnjambre(a)).toEqual({
      ...a,
      prendido: true,
      horario: null,
      soloSinUsar: false,
      aLaVez: 5,
    })
    // Sin ningún tamaño elegido, todos (si no, el botón no haría nada).
    expect(ajusteDelEnjambre({ ...a, tamanos: [] }).tamanos).toEqual(['chico', 'mediano', 'grande'])
  })
})

describe('el proyecto que usás, en el enjambre (D-287)', () => {
  const base = { copiaTrabajando: false, frentesEnParalelo: true }
  it('sin el enjambre, nada; con él, sus frentes en una copia, nunca en la carpeta', () => {
    expect(lugarDe({ ...base, usado: true, carpeta: 'libre' })).toBeNull()
    expect(lugarDe({ ...base, usado: false, carpeta: 'tuya' })).toBeNull()
    expect(lugarDe({ ...base, usado: true, carpeta: 'libre', enjambre: true })).toEqual({
      donde: 'copia',
      ocupa: '',
    })
    expect(lugarDe({ ...base, usado: false, carpeta: 'tuya', enjambre: true })).toEqual({
      donde: 'copia',
      ocupa: '',
    })
    // Con Frentes en paralelo apagado, como siempre.
    expect(
      lugarDe({ ...base, frentesEnParalelo: false, usado: true, carpeta: 'libre', enjambre: true }),
    ).toBeNull()
    // Lo demás no cambia.
    expect(lugarDe({ ...base, usado: false, carpeta: 'libre', enjambre: true })).toEqual({
      donde: 'carpeta',
      soloFrentes: false,
    })
  })
})

describe('el motor con el enjambre', () => {
  let dir: string
  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'iridium-pa10-'))
  })
  afterEach(async () => {
    await rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  })
  const usoCon = (usado: number): UsoSuscripcion => ({
    cincoHoras: { usado, libera: A_LAS_3 + 3_600_000, agotada: false },
    semana: { usado: 20, libera: null, agotada: false },
    ritmo: null,
    leido: A_LAS_3,
  })
  let n = 0
  const paso = (proyecto: string, extra: Partial<PasoSolo> = {}): PasoSolo => ({
    ruta: `C:\\P\\${proyecto}`,
    proyecto,
    frente: 'Galería',
    carpeta: 'galeria',
    texto: `Seguir ${proyecto}`,
    tamano: 'chico',
    linea: 9,
    enCurso: false,
    actualizado: A_LAS_3 - 86_400_000,
    ...extra,
  })

  function armar(o: {
    ajuste?: Partial<AjusteAvance>
    pasos?: PasoSolo[]
    revisiones?: RevisionSola[]
    usado?: number
    usadoEnIridium?: (ruta: string) => boolean
    apagados?: string[]
    quieto?: () => boolean
    copias?: CopiasDelAvance
    detener?: (lugar: string) => Promise<void>
  }) {
    let ahora = A_LAS_3
    const trabajando = new Set<string>()
    const arrancados: { lugar: string; texto: string | null }[] = []
    const estados: EstadoEnjambre[] = []
    const registro: string[] = []
    // El avance solo apagado, con «Solo cuando no uso Iridium» y el usuario usándolo: sin el enjambre, nada.
    const ajuste: AjusteAvance = {
      ...AJUSTE_AVANCE_INICIAL,
      prendido: false,
      soloSinUsar: true,
      aLaVez: 1,
      enjambre: 3,
      ...o.ajuste,
    }
    const archivo = new ArchivoArranques(join(dir, `arranques-${++n}.json`))
    const uso = usoCon(o.usado ?? 5)
    const a = new AvanceSolo({
      ajuste: async () => ajuste,
      apagados: async () => ({ proyectos: o.apagados ?? [], frentes: [] }),
      usoActual: () => uso,
      leerUso: async () => uso,
      bandeja: async () => [],
      pasos: async () =>
        (o.pasos ?? ['Alfa', 'Beta', 'Gamma', 'Delta'].map((p) => paso(p))).filter(
          (p) => !trabajando.has(p.ruta),
        ),
      revisiones: async () => o.revisiones ?? [],
      enMarcha: () => [...trabajando],
      ...(o.usadoEnIridium ? { usadoEnIridium: o.usadoEnIridium } : {}),
      sesionLista: async () => true,
      arrancar: async (lugar, _m, texto) => {
        arrancados.push({ lugar, texto })
        trabajando.add(lugar)
      },
      archivo,
      segundosSinUsar: () => 0,
      ahora: () => ahora,
      alEnjambre: (e) => estados.push(e),
      registrar: (t) => void registro.push(t),
      ...(o.detener ? { detener: o.detener } : {}),
      ...(o.quieto ? { quieto: o.quieto } : {}),
      ...(o.copias ? { copias: o.copias } : {}),
    })
    /** Lanza el enjambre y espera la mirada que larga (en Iridium no se la espera: el botón responde ya). */
    const lanzar = async () => {
      await a.enjambre(true)
      await a.mirar()
    }
    return {
      a,
      archivo,
      arrancados,
      estados,
      registro,
      trabajando,
      lanzar,
      pasar: () => {
        ahora += MIN
      },
    }
  }

  it('sin el enjambre, apagado y con el usuario usándolo, no toma nada', async () => {
    const m = armar({})
    await m.a.mirar()
    expect(m.arrancados).toEqual([])
  })

  it('lanzado, toma hasta su tope en una sola mirada, aunque el avance esté apagado', async () => {
    const m = armar({})
    await m.lanzar()
    expect(m.arrancados.map((x) => x.lugar)).toEqual(['C:\\P\\Alfa', 'C:\\P\\Beta', 'C:\\P\\Gamma'])
    expect(m.a.estadoEnjambre()).toMatchObject({
      activo: true,
      tope: 3,
      trabajando: 3,
      tomados: 3,
      fin: null,
    })
    // Lleno: la mirada siguiente no toma más.
    m.pasar()
    await m.a.mirar()
    expect(m.arrancados).toHaveLength(3)
    // Termina uno: toma el que quedaba.
    m.trabajando.delete('C:\\P\\Alfa')
    m.pasar()
    await m.a.mirar()
    expect(m.arrancados.map((x) => x.lugar)).toContain('C:\\P\\Delta')
    expect(m.a.estadoEnjambre().tomados).toBe(4)
  })

  it('termina solo cuando no queda nada y no trabaja ninguno, y avisa cuántos tomó', async () => {
    const m = armar({ pasos: [paso('Alfa')] })
    await m.lanzar()
    expect(m.a.estadoEnjambre().activo).toBe(true)
    m.trabajando.clear()
    m.pasar()
    await m.a.mirar()
    // Alfa ya se tomó (no se repite en 12 horas): no queda nada.
    expect(m.a.estadoEnjambre()).toMatchObject({ activo: false, fin: { motivo: 'listo', tomados: 1 } })
    // Sin el enjambre, vuelve a lo de siempre: apagado, nada.
    m.pasar()
    await m.a.mirar()
    expect(m.arrancados).toHaveLength(1)
  })

  it('sin nada para tomar, termina enseguida y lo dice', async () => {
    const m = armar({ pasos: [] })
    await m.lanzar()
    expect(m.a.estadoEnjambre()).toMatchObject({ activo: false, fin: { motivo: 'nada', tomados: 0 } })
    expect(m.estados.at(-1)?.activo).toBe(false)
  })

  it('con Cerrar o Apagar al terminar armado, no toma nada', async () => {
    const m = armar({ quieto: () => true })
    await m.lanzar()
    expect(m.arrancados).toEqual([])
    expect(m.a.estadoEnjambre().fin?.motivo).toBe('quieto')
  })

  it('Cerrar todas lo termina y detiene las sesiones que abrió, no las de antes (Q-419)', async () => {
    const detenidas: string[] = []
    const m = armar({ ajuste: { enjambre: 2 }, detener: async (l) => void detenidas.push(l) })
    await m.lanzar()
    expect(m.arrancados).toHaveLength(2)
    await m.a.enjambre(false, true)
    expect(m.a.estadoEnjambre()).toMatchObject({ activo: false, fin: { motivo: 'cortado', tomados: 2 } })
    expect(detenidas).toEqual(['C:\\P\\Alfa', 'C:\\P\\Beta'])
  })

  it('Que terminen lo suyo lo termina sin detener nada', async () => {
    const detenidas: string[] = []
    const m = armar({ ajuste: { enjambre: 2 }, detener: async (l) => void detenidas.push(l) })
    await m.lanzar()
    await m.a.enjambre(false)
    expect(detenidas).toEqual([])
  })

  it('su ✕ lo termina: no toma más y lo que trabaja sigue', async () => {
    const m = armar({ ajuste: { enjambre: 2 } })
    await m.lanzar()
    expect(m.arrancados).toHaveLength(2)
    await m.a.enjambre(false)
    expect(m.a.estadoEnjambre()).toMatchObject({ activo: false, trabajando: 2, fin: { motivo: 'a-mano' } })
    m.trabajando.clear()
    m.pasar()
    await m.a.mirar()
    expect(m.arrancados).toHaveLength(2)
  })

  it('respeta el proyecto que usás, lo apagado y el uso que deja libre', async () => {
    const m = armar({
      usadoEnIridium: (r) => r === 'C:\\P\\Alfa',
      apagados: ['C:\\P\\Beta'],
    })
    await m.lanzar()
    expect(m.arrancados.map((x) => x.lugar)).toEqual(['C:\\P\\Gamma', 'C:\\P\\Delta'])
    // Con el período casi gastado (queda menos de lo que pide un paso chico), nada.
    const sinUso = armar({ usado: 95 })
    await sinUso.lanzar()
    expect(sinUso.arrancados).toEqual([])
    expect(sinUso.a.estadoEnjambre().activo).toBe(false)
  })

  it('las reservas por tamaño: con medio período, entra un mediano y no dos', async () => {
    const m = armar({
      usado: 40,
      pasos: [paso('Alfa', { tamano: 'mediano' }), paso('Beta', { tamano: 'mediano' })],
    })
    await m.lanzar()
    expect(m.arrancados.map((x) => x.lugar)).toEqual(['C:\\P\\Alfa'])
  })

  it('la revisión no espera el día: la hecha antes del enjambre no cuenta, la de este sí', async () => {
    const revision: RevisionSola = {
      ruta: 'C:\\P\\Alfa',
      nombre: 'Alfa',
      ideas: ['T-9'],
      pasos: [],
      nucleo: [],
      sinPasos: [],
      sinLugar: [],
    }
    const m = armar({ pasos: [], revisiones: [revision] })
    // Una revisión de Alfa hace una hora: sin el enjambre, no se repite en el día.
    await m.archivo.anotar({
      cuando: A_LAS_3 - 60 * MIN,
      momento: 'avance',
      resultado: 'arranco',
      proyecto: { ruta: 'C:\\P\\Alfa', nombre: 'Alfa', preguntas: [] },
      sinUsarIridium: 0,
      ausente: false,
      paso: { frente: 'Revisión', carpeta: '', texto: TEXTO_REVISION, tamano: 'chico', linea: 0 },
      uso: { antes: { periodo: 0, semana: 0 }, despues: null },
    })
    await m.lanzar()
    expect(m.arrancados).toEqual([
      { lugar: 'C:\\P\\Alfa', texto: expect.stringContaining('ideas nuevas sin evaluar: T-9') },
    ])
    // La de este enjambre sí cuenta: al terminar, no la repite y el enjambre termina.
    m.trabajando.clear()
    m.pasar()
    await m.a.mirar()
    expect(m.arrancados).toHaveLength(1)
    expect(m.a.estadoEnjambre().activo).toBe(false)
  })

  it('lo que ya revisó no lo vuelve a mandar, ni en otro enjambre; lo nuevo sí, solo (Q-419)', async () => {
    const revision: RevisionSola = {
      ruta: 'C:\\P\\Alfa',
      nombre: 'Alfa',
      ideas: ['T-9'],
      pasos: [{ frente: 'Galería', cuantos: 1, textos: ['Subir fotos'] }],
      nucleo: ['T-4'],
      sinPasos: [],
      sinLugar: [],
    }
    const revisiones = [revision]
    const m = armar({ pasos: [], revisiones })
    await m.lanzar()
    expect(m.arrancados).toHaveLength(1)
    // La IA dejó todo como estaba (la idea sin evaluar, el paso sin tamaño): otro enjambre, más tarde, no la repite.
    m.trabajando.clear()
    m.pasar()
    await m.a.mirar()
    expect(m.a.estadoEnjambre().activo).toBe(false)
    m.pasar()
    await m.lanzar()
    expect(m.arrancados).toHaveLength(1)
    expect(m.a.estadoEnjambre().fin?.motivo).toBe('nada')
    // Una idea nueva y un paso nuevo: va la revisión, con solo lo nuevo.
    revisiones[0] = {
      ...revision,
      ideas: ['T-9', 'T-10'],
      pasos: [{ frente: 'Galería', cuantos: 2, textos: ['Subir fotos', 'Borrar fotos'] }],
    }
    m.pasar()
    await m.lanzar()
    expect(m.arrancados).toHaveLength(2)
    const texto = m.arrancados[1]?.texto ?? ''
    expect(texto).toContain('ideas nuevas sin evaluar: T-10;')
    expect(texto).not.toContain('T-9')
    expect(texto).not.toContain('T-4')
    expect(texto).toContain('Galería (1)')
  })

  it('una revisión que se quedó sin uso no cuenta como revisada (Q-419)', async () => {
    const revision: RevisionSola = {
      ruta: 'C:\\P\\Alfa',
      nombre: 'Alfa',
      ideas: ['T-9'],
      pasos: [],
      nucleo: [],
      sinPasos: [],
      sinLugar: [],
    }
    const m = armar({ pasos: [], revisiones: [revision] })
    await m.lanzar()
    expect((await m.archivo.leer()).revisados.map((r) => r.clave)).toEqual(['idea|T-9'])
    m.a.sinUso('C:\\P\\Alfa', null)
    // Se guarda aparte: se espera a que esté, no un tiempo fijo (con la PC cargada no alcanzaba).
    await expect
      .poll(async () => (await m.archivo.leer()).revisados, { timeout: 20_000, interval: 10 })
      .toEqual([])
  })

  it('en el proyecto que usás, toma sus frentes en copias aparte y no toca la carpeta ni el Núcleo', async () => {
    const FRENTES: FrenteDelAvance[] = [
      { clave: 'galeria', toca: ['src/galeria'], choques: [] },
      { clave: 'avisos', toca: ['src/avisos'], choques: [] },
      { clave: 'viejo', toca: null, choques: [] },
    ]
    const abiertas: string[] = []
    const copias: CopiasDelAvance = {
      frentes: async () => FRENTES,
      pueden: async () => new Set(['galeria', 'avisos']),
      abrir: async (_p, frente) => {
        abiertas.push(frente)
        return `C:\\Datos\\copias\\${frente}`
      },
      cerrar: async () => {},
    }
    const pasoDe = (carpeta: string, extra: Partial<PasoSolo> = {}) =>
      paso('Alfa', { carpeta, frente: carpeta, texto: `Seguir ${carpeta}`, ...extra })
    const m = armar({
      usadoEnIridium: (r) => r === 'C:\\P\\Alfa',
      copias,
      pasos: [pasoDe('', { codigo: 'T-1' }), pasoDe('viejo'), pasoDe('galeria'), pasoDe('avisos')],
    })
    await m.lanzar()
    expect(abiertas).toEqual(['galeria', 'avisos'])
    expect(m.arrancados.map((x) => x.lugar)).toEqual([
      'C:\\Datos\\copias\\galeria',
      'C:\\Datos\\copias\\avisos',
    ])
    // Sin el enjambre, el proyecto que usás no se toca.
    const sin = armar({
      ajuste: { prendido: true, soloSinUsar: false, aLaVez: 4 },
      usadoEnIridium: () => true,
      copias,
    })
    await sin.a.mirar()
    expect(sin.arrancados).toEqual([])
  })

  // T-230: una copia a medio borrar (con un `.asar` adentro) colgaba la fila de copias del proyecto; el enjambre, que
  // esperaba preparar la suya, no tomaba nada más hasta cerrar Iridium.
  it('si preparar una copia se cuelga, lo anota y sigue con lo demás', async () => {
    try {
      let colgada = () => {}
      const llegoALaCopia = new Promise<void>((r) => {
        colgada = r
      })
      const copias: CopiasDelAvance = {
        frentes: async () => [
          { clave: 'galeria', toca: ['src/galeria'], choques: [] },
          { clave: 'avisos', toca: ['src/avisos'], choques: [] },
        ],
        pueden: async () => new Set(['galeria', 'avisos']),
        // La de Galería no termina nunca, como el borrado de la copia colgada.
        abrir: (_p, frente) => {
          if (frente !== 'galeria') return Promise.resolve(`C:\\Datos\\copias\\${frente}`)
          // El reloj falso desde acá: el tope de la copia se pone enseguida; lo de antes usa el disco de verdad.
          vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
          colgada()
          return new Promise<string>(() => {})
        },
        cerrar: async () => {},
      }
      const pasoDe = (carpeta: string) =>
        paso('Alfa', { carpeta, frente: carpeta, texto: `Seguir ${carpeta}` })
      const m = armar({
        usadoEnIridium: (r) => r === 'C:\\P\\Alfa',
        copias,
        pasos: [pasoDe('galeria'), pasoDe('avisos'), paso('Beta')],
      })
      await m.a.enjambre(true)
      const mirada = m.a.mirar()
      await llegoALaCopia
      await vi.advanceTimersByTimeAsync(ESPERA_COPIA_MS)
      await mirada
      expect(m.registro).toContain(
        'Avance solo: Alfa — no se pudo preparar la copia de galeria: preparar la copia tardó más de 3 minutos',
      )
      expect(m.arrancados.map((x) => x.lugar)).toEqual(['C:\\Datos\\copias\\avisos', 'C:\\P\\Beta'])
      expect(m.a.estadoEnjambre().buscando).toBe(false)
    } finally {
      vi.useRealTimers()
    }
  })
})

// R-182: el enjambre dice que está buscando y, cuando no toma, por qué (por proyecto); un error al buscar se ve.
describe('lo que dice el enjambre mientras busca y lo que no toma (R-182)', () => {
  let dir: string
  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'iridium-r182-'))
  })
  afterEach(async () => {
    await rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  })
  const uso = (usado: number): UsoSuscripcion => ({
    cincoHoras: { usado, libera: A_LAS_3 + 3_600_000, agotada: false },
    semana: { usado: 20, libera: null, agotada: false },
    ritmo: null,
    leido: A_LAS_3,
  })
  const pasoDe = (proyecto: string, extra: Partial<PasoSolo> = {}): PasoSolo => ({
    ruta: `C:\\P\\${proyecto}`,
    proyecto,
    frente: 'Galería',
    carpeta: 'galeria',
    texto: `Seguir ${proyecto}`,
    tamano: 'chico',
    linea: 9,
    enCurso: false,
    actualizado: A_LAS_3 - 86_400_000,
    ...extra,
  })
  function armar(o: {
    pasos: () => Promise<PasoSolo[]>
    usado?: number
    usadoEnIridium?: (ruta: string) => boolean
    apagados?: string[]
    sesion?: boolean
  }) {
    const trabajando = new Set<string>()
    const estados: EstadoEnjambre[] = []
    const registro: string[] = []
    const u = uso(o.usado ?? 5)
    const a = new AvanceSolo({
      ajuste: async () => ({ ...AJUSTE_AVANCE_INICIAL, enjambre: 4 }),
      apagados: async () => ({ proyectos: o.apagados ?? [], frentes: [] }),
      usoActual: () => u,
      leerUso: async () => u,
      bandeja: async () => [],
      // Con el enjambre, los pasos de un proyecto donde ya trabaja una IA se leen igual (como en `ipc/puente.ts`).
      pasos: o.pasos,
      enMarcha: () => [...trabajando],
      ...(o.usadoEnIridium ? { usadoEnIridium: o.usadoEnIridium } : {}),
      sesionLista: async () => o.sesion ?? true,
      arrancar: async (lugar) => void trabajando.add(lugar),
      archivo: new ArchivoArranques(join(dir, `arranques-${Math.random()}.json`)),
      segundosSinUsar: () => 0,
      ahora: () => A_LAS_3,
      alEnjambre: (e) => estados.push(e),
      registrar: (t) => void registro.push(t),
    })
    return { a, estados, registro, trabajando }
  }

  it('al lanzarlo ya dice que busca, y deja de decirlo al terminar de mirar', async () => {
    const m = armar({ pasos: async () => [pasoDe('Alfa')] })
    const lanzado = await m.a.enjambre(true)
    expect(lanzado).toMatchObject({ activo: true, buscando: true, trabajando: 0 })
    await m.a.mirar()
    expect(m.a.estadoEnjambre()).toMatchObject({ activo: true, buscando: false, trabajando: 1 })
  })

  it('dice por qué no tomó cada proyecto: lo usás, apagado, ya trabaja ahí', async () => {
    const m = armar({
      pasos: async () => [
        pasoDe('Alfa'),
        pasoDe('Beta'),
        pasoDe('Gamma'),
        pasoDe('Gamma', { carpeta: 'avisos' }),
      ],
      usadoEnIridium: (r) => r === 'C:\\P\\Alfa',
      apagados: ['C:\\P\\Beta'],
    })
    await m.a.enjambre(true)
    await m.a.mirar()
    expect(m.a.estadoEnjambre()).toMatchObject({ trabajando: 1, freno: null })
    expect(m.a.estadoEnjambre().esperan).toEqual([
      { nombre: 'Alfa', motivo: 'usando' },
      { nombre: 'Beta', motivo: 'apagado' },
      { nombre: 'Gamma', motivo: 'trabajando' },
    ])
    expect(
      m.registro.some((t) => t.includes('no toma más: Alfa (usando), Beta (apagado), Gamma (trabajando)')),
    ).toBe(true)
    // Libre Gamma, toma su otro frente; al terminar todo, el fin lo recuerda para el aviso.
    m.trabajando.clear()
    await m.a.mirar()
    expect(m.a.estadoEnjambre()).toMatchObject({ activo: true, trabajando: 1, tomados: 2 })
    m.trabajando.clear()
    await m.a.mirar()
    expect(m.a.estadoEnjambre().fin).toMatchObject({
      motivo: 'listo',
      esperan: expect.arrayContaining([{ nombre: 'Gamma', motivo: 'reciente' }]),
    })
  })

  it('lo que no entra en el uso que queda, y sin uso o sin sesión, lo que frena a todos', async () => {
    const grande = armar({ usado: 50, pasos: async () => [pasoDe('Alfa', { tamano: 'grande' })] })
    await grande.a.enjambre(true)
    await grande.a.mirar()
    expect(grande.a.estadoEnjambre().fin).toMatchObject({
      motivo: 'nada',
      esperan: [
        { nombre: 'Alfa', motivo: 'uso', detalle: expect.stringMatching(/^pide 70 % libre y quedan \d+ %$/) },
      ],
    })
    const sinUso = armar({ usado: 100, pasos: async () => [pasoDe('Alfa')] })
    await sinUso.a.enjambre(true)
    await sinUso.a.mirar()
    expect(sinUso.a.estadoEnjambre().fin).toMatchObject({ motivo: 'nada', freno: 'sin-uso' })
    const sinSesion = armar({ sesion: false, pasos: async () => [pasoDe('Alfa')] })
    await sinSesion.a.enjambre(true)
    await sinSesion.a.mirar()
    expect(sinSesion.a.estadoEnjambre().fin).toMatchObject({ motivo: 'nada', freno: 'sin-sesion' })
  })

  it('un error al buscar no lo deja colgado: termina y dice cuál', async () => {
    const m = armar({
      pasos: async () => {
        throw new Error('no se pudo leer el mapa')
      },
    })
    await m.a.enjambre(true)
    await m.a.mirar()
    expect(m.a.estadoEnjambre()).toMatchObject({
      activo: false,
      buscando: false,
      fin: { motivo: 'fallo', detalle: 'no se pudo leer el mapa' },
    })
  })
})
