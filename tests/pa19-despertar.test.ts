// PA-I19 (En paralelo, parte 7, etapa 4; T-339, D-416): cuándo se despierta solo al chat del proyecto y qué se le dice.
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { type DependenciasEncargos, Encargos } from '../src/main/app/encargos'
import {
  desperto,
  ESPERA_FRENADO_MS,
  ESPERA_TERMINADOS_MS,
  escribioAlChat,
  leerDespertar,
  mensajeParaDespertar,
  paraDespertar,
  seDetuvo,
  sigueAlTerminar,
} from '../src/main/core/director'
import {
  contados,
  type DatosEncargos,
  type Encargo,
  escribirEncargos,
  leerEncargos,
  ponerFrenada,
  SIN_ENCARGOS,
} from '../src/main/core/encargos'
import { conNovedades, tituloSinLoDeIridium } from '../src/main/core/sesiones'

const P = 'C:/Proyectos/Alfa'
const T = 1_000_000
const e = (id: string, mas: Partial<Encargo> = {}): Encargo => ({
  id,
  proyecto: P,
  frente: id.toLowerCase(),
  titulo: `Lo de ${id}`,
  lograr: 'x',
  sabe: '',
  comprobar: 'x',
  noTocar: '',
  cambia: [],
  trae: [],
  entrega: [],
  motor: false,
  tamano: 'chico',
  despuesDe: [],
  estado: 'trabajando',
  orden: 1,
  huellas: {},
  avisos: [],
  frenos: 0,
  vueltas: 0,
  historia: [{ cuando: T, que: 'x' }],
  ...mas,
})
const hecho = (id: string, mas: Partial<Encargo> = {}) =>
  e(id, { estado: 'hecho', juntado: T, resumen: 'Quedó', ...mas })
const frenado = (id: string, mas: Partial<Encargo> = {}) =>
  e(id, { estado: 'frenado', frenadoPor: 'error', frenos: 2, ...mas })
const datos = (...encargos: Encargo[]): DatosEncargos => ({ ...structuredClone(SIN_ENCARGOS), encargos })
const ids = (d: DatosEncargos, ahora = T) => {
  const m = paraDespertar(d, P, ahora)
  return m && [...m.terminaron, ...m.frenados].map((x) => x.id)
}

describe('cuándo se despierta', () => {
  it('lo terminado espera a los demás y se cuenta junto, pero no para siempre', () => {
    expect(ids(datos(hecho('E-1'), e('E-2')))).toBeNull()
    expect(ids(datos(hecho('E-1'), e('E-2')), T + ESPERA_TERMINADOS_MS)).toEqual(['E-1'])
    expect(ids(datos(hecho('E-1'), hecho('E-2')))).toEqual(['E-1', 'E-2'])
    // Cerrado y sin juntar todavía es trabajo en marcha.
    expect(ids(datos(hecho('E-1'), e('E-2', { estado: 'hecho' })))).toBeNull()
  })
  it('lo frenado espera dos minutos si hay otro en marcha; si no, nada', () => {
    const d = datos(frenado('E-1'), e('E-2'))
    expect(ids(d)).toBeNull()
    expect(ids(d, T + ESPERA_FRENADO_MS)).toEqual(['E-1'])
    expect(ids(datos(frenado('E-1')))).toEqual(['E-1'])
    // Uno que todavía va a retomarse solo no se cuenta.
    expect(ids(datos(frenado('E-1', { frenos: 1 })))).toBeNull()
  })
  it('el que detuvo el usuario no despierta a nadie, ni frena lo que terminó', () => {
    const suyo = frenado('E-1', { frenadoPor: 'usuario', frenos: 0 })
    expect(ids(datos(suyo))).toBeNull()
    expect(ids(datos(suyo, hecho('E-2')))).toEqual(['E-2'])
  })
  it('uno en la cola detrás de otro frenado no cuenta como en marcha', () => {
    const cola = (mas: Partial<Encargo>) => e('E-3', { estado: 'cola', ...mas })
    expect(ids(datos(hecho('E-1'), cola({})))).toBeNull()
    expect(ids(datos(hecho('E-1'), frenado('E-2'), cola({ despuesDe: ['E-2'] })))).toEqual(['E-1', 'E-2'])
    expect(ids(datos(hecho('E-1'), frenado('E-2'), cola({ frente: 'e-2' })))).toEqual(['E-1', 'E-2'])
  })
  it('lo de otro proyecto no cuenta, y lo ya contado tampoco', () => {
    const d = datos(hecho('E-1'), e('E-2', { proyecto: 'C:/Proyectos/Beta' }))
    expect(ids(d)).toEqual(['E-1'])
    expect(ids(contados(d, d.encargos))).toBeNull()
  })
  it('la carpeta en sus manos lo despierta una sola vez por turno', () => {
    const d = datos()
    d.turnos = [{ que: 'carpeta', proyecto: P, encargo: 'chat', desde: T, paso: 'retenido' }]
    const m = paraDespertar(d, P, T)
    expect(m?.carpeta).toBe(T)
    if (m) expect(paraDespertar(desperto(d, P, m), P, T)).toBeNull()
  })

  it('al terminar su programa sigue solo si le queda la carpeta y nada lo frena (T-391)', () => {
    const d = datos()
    expect(sigueAlTerminar(d, P)).toBe(false)
    d.turnos = [{ que: 'carpeta', proyecto: P, encargo: 'chat', desde: T, paso: 'retenido' }]
    expect(sigueAlTerminar(d, P)).toBe(true)
    expect(sigueAlTerminar(ponerFrenada(d, P, true), P)).toBe(false)
    expect(sigueAlTerminar(desperto(d, P, { terminaron: [], frenados: [], carpeta: T }), P)).toBe(false)
  })
  it('tres veces seguidas sin que nada se cierre y para; algo terminado o un mensaje lo habilitan', () => {
    let d = datos(frenado('E-1'))
    const m = { terminaron: [], frenados: d.encargos }
    for (let i = 0; i < 3; i++) {
      expect(seDetuvo(d, P, m)).toBe(false)
      d = desperto(d, P, m)
    }
    // Reabrir Iridium no reinicia la cuenta.
    d = leerEncargos(escribirEncargos(d))
    expect(seDetuvo(d, P, m)).toBe(true)
    expect(seDetuvo(d, P, { terminaron: [hecho('E-2')], frenados: [] })).toBe(false)
    expect(seDetuvo(escribioAlChat(d, P), P, m)).toBe(false)
  })
  it('la línea gris nombra lo que pasó, y un mensaje del usuario no lo es', () => {
    const texto = mensajeParaDespertar({
      terminaron: [hecho('E-1'), hecho('E-2')],
      frenados: [frenado('E-3')],
    })
    expect(leerDespertar(texto)).toBe(
      'Iridium le contó a la IA: terminaron «Lo de E-1» y «Lo de E-2»; se frenó «Lo de E-3»',
    )
    expect(leerDespertar('Hola, Iridium te despierta: nada')).toBeNull()
  })
})

describe('el título de la conversación que empezó Iridium', () => {
  const texto = mensajeParaDespertar({ terminaron: [hecho('E-1')], frenados: [] })
  it('dice qué pasó; cortado antes de terminar lo interno, no hay', () => {
    const entero = conNovedades(texto, '- E-1 terminó')
    expect(tituloSinLoDeIridium(entero)).toBe('Iridium le contó a la IA: terminó «Lo de E-1»')
    expect(tituloSinLoDeIridium(entero.replace(/\s+/g, ' '))).toBe(
      'Iridium le contó a la IA: terminó «Lo de E-1»',
    )
    expect(tituloSinLoDeIridium(entero.slice(0, 60))).toBeNull()
    expect(tituloSinLoDeIridium(' Hola ')).toBe('Hola')
    expect(tituloSinLoDeIridium(undefined)).toBeNull()
  })
})

describe('despertarlo', () => {
  let carpeta: string
  let mandados: string[]
  let avisos: string[]
  let ocupado: boolean
  let encargos: Encargos
  let ahora: number
  let sale: boolean
  const abrir = async (d: DatosEncargos, mas: Partial<DependenciasEncargos> = {}) => {
    await writeFile(join(carpeta, 'encargos.json'), escribirEncargos(d))
    encargos = new Encargos({
      datos: carpeta,
      proyectos: async () => [P],
      paralelo: { deQuien: () => null, de: async () => [] } as unknown as DependenciasEncargos['paralelo'],
      ocupada: () => ocupado,
      chatDe: () => null,
      mandar: async () => true,
      detener: async () => {},
      aLaVez: async () => 2,
      otrosTrabajando: () => 0,
      hayUso: () => true,
      avisar: (t) => avisos.push(t),
      ahora: () => ahora,
      programas: {
        procesos: async () => [],
        sinAnotar: async () => [],
        limpiarProgramas: async () => {},
      } as unknown as NonNullable<DependenciasEncargos['programas']>,
      // Como la conversación: lo que pasó va delante, y queda dicho.
      despertar: async (p, texto) => {
        if (!sale) return false
        const n = await encargos.novedades(p)
        mandados.push(`${n?.texto}\n${texto}`)
        await n?.dicho()
        return true
      },
      ...mas,
    })
    await encargos.iniciar()
    await quieto()
  }
  const quieto = async () => {
    await encargos.mirar()
    await new Promise((r) => setTimeout(r, 60))
    await encargos.mirar()
  }
  beforeEach(async () => {
    carpeta = await mkdtemp(join(tmpdir(), 'iridium-pa19-'))
    mandados = []
    avisos = []
    ocupado = false
    sale = true
    ahora = Date.now()
  })
  afterEach(async () => {
    encargos.cerrando()
    await rm(carpeta, { recursive: true, force: true, maxRetries: 5 })
  })
  const listos = () => datos(hecho('E-1', { historia: [{ cuando: Date.now(), que: 'x' }] }))

  it('una sola vez, con el detalle de cada uno', async () => {
    await abrir(listos())
    await vi.waitFor(() => expect(mandados).toHaveLength(1))
    expect(mandados[0]).toContain('E-1 «Lo de E-1» (e-1) terminó y ya está junto: Quedó')
    await quieto()
    expect(mandados).toHaveLength(1)
  })
  it('respondiendo no se lo despierta; al terminar, sí, salvo que el usuario le haya escrito y ya lo sepa', async () => {
    ocupado = true
    await abrir(listos())
    expect(mandados).toEqual([])
    await (await encargos.novedades(P))?.dicho()
    ocupado = false
    await quieto()
    expect(mandados).toEqual([])
  })
  it('detenido por el usuario, espera a que le escriba', async () => {
    ocupado = true
    await abrir(listos())
    // También si solo esperaba algo de fondo: ahí no hay turno que termine «detenida».
    await encargos.detuvoAlChat(P)
    ocupado = false
    await quieto()
    expect(mandados).toEqual([])
    // Tampoco al volver a abrir Iridium.
    encargos.cerrando()
    await abrir(leerEncargos(await readFile(join(carpeta, 'encargos.json'), 'utf8')))
    expect(mandados).toEqual([])
    await encargos.escribioAlChat(P)
    await quieto()
    expect(mandados).toHaveLength(1)
  })
  it('sin uso, o con Iridium por cerrarse, espera sin perder lo que pasó', async () => {
    let uso = false
    await abrir(listos(), { puedeDespertar: async () => uso })
    expect(mandados).toEqual([])
    uso = true
    await quieto()
    expect(mandados).toHaveLength(1)
  })
  it('si no sale, se prueba de nuevo más tarde', async () => {
    sale = false
    await abrir(listos())
    sale = true
    await quieto()
    expect(mandados).toEqual([])
    ahora += 60_000
    await quieto()
    expect(mandados).toHaveLength(1)
  })
  it('a la cuarta vez sin que nada se cierre, avisa una vez y no lo despierta', async () => {
    const d = datos(frenado('E-1'))
    d.despertares = [{ proyecto: P, seguidos: 3 }]
    await abrir(d)
    await quieto()
    expect(mandados).toEqual([])
    expect(avisos).toEqual(['La IA de Alfa te necesita'])
    await encargos.escribioAlChat(P)
    await quieto()
    expect(mandados).toHaveLength(1)
  })
})
