// PA-I8 (En paralelo, parte 4; T-189, D-274): el avance solo abre frentes en paralelo. Dónde va cada paso (`lugarDe` y
// `vaEnLugar`), el motor con un `CopiasDelAvance` falso (toma un frente en la carpeta y otro en una copia, la cierra al
// terminar, respeta «A la vez», el interruptor, los choques y lo que toca a todos) y, con repositorios de verdad, la copia
// del avance: se abre sin mandar nada, se junta y se borra sola, queda si falta algo y pasa a ser del usuario si le escribe.
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { AjusteAvance, UsoSuscripcion } from '../src/compartido/puente'
import { AvanceSolo, type CopiasDelAvance } from '../src/main/app/avance'
import { CERRAR_QUIETA_MS, INSTRUCCION_OTRA_IA, Paralelo } from '../src/main/app/paralelo'
import {
  AJUSTE_AVANCE_INICIAL,
  type FrenteDelAvance,
  type LugarLibre,
  lugarDe,
  type PasoSolo,
  type RespuestasSolas,
  vaEnLugar,
} from '../src/main/core/avance'
import { frentesFueraDelAvance, leerCopias } from '../src/main/core/paralelo'
import { ArchivoArranques } from '../src/main/infra/arranques'
import { AjusteAvance as EsquemaAvance } from '../src/main/infra/config'
import { leerArchivoCopias } from '../src/main/infra/copias'

const MIN = 60_000

/** Alfa: Galería y Avisos no se tocan; Notas choca con Galería; Viejo no dice qué toca. */
const FRENTES: FrenteDelAvance[] = [
  { clave: 'galeria', toca: ['src/galeria', 'src/fotos'], choques: [{ clave: 'notas' }] },
  { clave: 'avisos', toca: ['src/avisos'], choques: [] },
  { clave: 'notas', toca: ['src/notas', 'src/fotos'], choques: [{ clave: 'galeria' }] },
  { clave: 'viejo', toca: null, choques: [] },
]

describe('dónde va cada paso (D-274 › 1)', () => {
  const base = { usado: false, copiaTrabajando: false, frentesEnParalelo: true }

  it('lugarDe: la carpeta libre; la carpeta con una copia trabajando; una copia junto a un paso del avance; nada', () => {
    expect(lugarDe({ ...base, carpeta: 'libre' })).toEqual({ donde: 'carpeta', soloFrentes: false })
    expect(lugarDe({ ...base, carpeta: 'libre', copiaTrabajando: true })).toEqual({
      donde: 'carpeta',
      soloFrentes: true,
    })
    expect(lugarDe({ ...base, carpeta: { avance: 'galeria' } })).toEqual({ donde: 'copia', ocupa: 'galeria' })
    // Tu chat en la carpeta: no se sabe qué toca.
    expect(lugarDe({ ...base, carpeta: 'tuya' })).toBeNull()
    // Un paso del avance que no es de un frente (la Bandeja, la revisión, el Núcleo) toca lo de todos.
    expect(lugarDe({ ...base, carpeta: { avance: null } })).toBeNull()
    // El proyecto que usás, nunca.
    expect(lugarDe({ ...base, usado: true, carpeta: 'libre' })).toBeNull()
    // El interruptor apagado: como antes, un paso por proyecto.
    expect(lugarDe({ ...base, frentesEnParalelo: false, carpeta: { avance: 'galeria' } })).toBeNull()
    expect(lugarDe({ ...base, frentesEnParalelo: false, carpeta: 'libre' })).toEqual({
      donde: 'carpeta',
      soloFrentes: false,
    })
  })

  it('vaEnLugar: en la carpeta libre todo; con una copia trabajando, solo un frente con «Toca»; en una copia, uno que no choca', () => {
    const nada = new Set<string>()
    const carpeta: LugarLibre = { donde: 'carpeta', soloFrentes: false }
    const soloFrentes: LugarLibre = { donde: 'carpeta', soloFrentes: true }
    const copia: LugarLibre = { donde: 'copia', ocupa: 'galeria' }
    // La carpeta libre: cualquier paso, también del Núcleo (carpeta vacía), salvo los frentes de afuera.
    expect(vaEnLugar(carpeta, '', nada, null)).toBe(true)
    expect(vaEnLugar(carpeta, 'viejo', nada, null)).toBe(true)
    expect(vaEnLugar(carpeta, 'avisos', new Set(['avisos']), FRENTES)).toBe(false)
    // Con una copia trabajando: solo frentes que dicen qué toca.
    expect(vaEnLugar(soloFrentes, 'avisos', nada, FRENTES)).toBe(true)
    expect(vaEnLugar(soloFrentes, 'viejo', nada, FRENTES)).toBe(false)
    expect(vaEnLugar(soloFrentes, '', nada, FRENTES)).toBe(false)
    expect(vaEnLugar(soloFrentes, 'avisos', nada, null)).toBe(false)
    // En una copia: otro frente con «Toca», que no choca con el de la carpeta y que puede abrir su copia.
    expect(vaEnLugar(copia, 'avisos', nada, FRENTES)).toBe(true)
    expect(vaEnLugar(copia, 'galeria', nada, FRENTES)).toBe(false)
    expect(vaEnLugar(copia, 'notas', nada, FRENTES)).toBe(false)
    expect(vaEnLugar(copia, 'viejo', nada, FRENTES)).toBe(false)
    expect(vaEnLugar(copia, '', nada, FRENTES)).toBe(false)
    expect(vaEnLugar(copia, 'avisos', nada, FRENTES, () => false)).toBe(false)
    expect(vaEnLugar(null, 'avisos', nada, FRENTES)).toBe(false)
  })

  it('el ajuste: prendido de entrada y en un config.json de antes', () => {
    expect(AJUSTE_AVANCE_INICIAL.frentesEnParalelo).toBe(true)
    const { frentesEnParalelo: _, ...viejo } = AJUSTE_AVANCE_INICIAL
    expect(EsquemaAvance.parse(viejo).frentesEnParalelo).toBe(true)
    expect(EsquemaAvance.parse({ ...viejo, frentesEnParalelo: false }).frentesEnParalelo).toBe(false)
  })
})

describe('el motor con frentes en paralelo (D-274 › 2 a 6)', () => {
  let dir: string
  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'iridium-pa8-'))
  })
  afterEach(async () => {
    await rm(dir, { recursive: true, force: true })
  })
  const A_LAS_3 = new Date(2026, 11, 5, 15, 0).getTime()
  const uso: UsoSuscripcion = {
    cincoHoras: { usado: 5, libera: A_LAS_3 + 3_600_000, agotada: false },
    semana: { usado: 20, libera: null, agotada: false },
    ritmo: null,
    leido: A_LAS_3,
  }
  const ALFA = 'C:\\P\\Alfa'
  let armados = 0
  const paso = (carpeta: string, proyecto = 'Alfa', extra: Partial<PasoSolo> = {}): PasoSolo => ({
    ruta: `C:\\P\\${proyecto}`,
    proyecto,
    frente: carpeta,
    carpeta,
    texto: `Seguir ${carpeta}`,
    tamano: 'chico',
    linea: 9,
    enCurso: false,
    actualizado: A_LAS_3 - 86_400_000,
    ...extra,
  })

  function armar(o: {
    ajuste?: Partial<AjusteAvance>
    pasos?: PasoSolo[]
    bandeja?: RespuestasSolas[]
    copias?: Partial<CopiasDelAvance> | null
  }) {
    let ahora = A_LAS_3
    const trabajando = new Set<string>()
    const arrancados: { lugar: string; texto: string | null }[] = []
    const abiertas: string[] = []
    const cerradas: string[] = []
    /** Lo que da `paralelo()`: las copias abiertas con sus frentes, como `fueraDelAvance`. */
    const copiasAbiertas: { proyecto: string; frente: string; carpeta: string }[] = []
    const ajuste: AjusteAvance = { ...AJUSTE_AVANCE_INICIAL, prendido: true, aLaVez: 2, ...o.ajuste }
    const archivo = new ArchivoArranques(join(dir, `arranques-${++armados}.json`))
    const copias: CopiasDelAvance = {
      frentes: async () => FRENTES,
      pueden: async () => new Set(FRENTES.filter((f) => f.toca).map((f) => f.clave)),
      abrir: async (proyecto, frente) => {
        const carpeta = `C:\\Datos\\copias\\${frente}`
        abiertas.push(frente)
        copiasAbiertas.push({ proyecto, frente, carpeta })
        return carpeta
      },
      cerrar: async (carpeta) => {
        cerradas.push(carpeta)
        const i = copiasAbiertas.findIndex((c) => c.carpeta === carpeta)
        if (i >= 0) copiasAbiertas.splice(i, 1)
      },
      ...o.copias,
    }
    const a = new AvanceSolo({
      ajuste: async () => ajuste,
      apagados: async () => ({ proyectos: [], frentes: [] }),
      usoActual: () => uso,
      leerUso: async () => uso,
      bandeja: async () => o.bandeja ?? [],
      pasos: async () => o.pasos ?? [paso('galeria'), paso('avisos')],
      enMarcha: () => [...trabajando],
      paralelo: async () => ({
        trabajando: copiasAbiertas.filter((c) => trabajando.has(c.carpeta)).map((c) => c.proyecto),
        frentes: [...new Set(copiasAbiertas.map((c) => c.proyecto))].map((ruta) => ({
          ruta,
          carpetas: frentesFueraDelAvance(
            FRENTES,
            copiasAbiertas.filter((c) => c.proyecto === ruta).map((c) => c.frente),
          ),
        })),
      }),
      ...(o.copias === null ? {} : { copias }),
      sesionLista: async () => true,
      arrancar: async (lugar, _m, texto) => {
        arrancados.push({ lugar, texto })
        trabajando.add(lugar)
      },
      archivo,
      segundosSinUsar: () => 0,
      ahora: () => ahora,
    })
    return {
      a,
      archivo,
      arrancados,
      abiertas,
      cerradas,
      copiasAbiertas,
      trabajando,
      pasar: () => {
        ahora += MIN
      },
    }
  }

  it('toma Galería en la carpeta y, a la mirada siguiente, Avisos en una copia; al terminar, la cierra', async () => {
    const m = armar({})
    await m.a.mirar()
    expect(m.arrancados).toEqual([{ lugar: ALFA, texto: expect.stringContaining('«Seguir galeria»') }])
    m.pasar()
    await m.a.mirar()
    expect(m.abiertas).toEqual(['avisos'])
    expect(m.arrancados[1]).toEqual({
      lugar: 'C:\\Datos\\copias\\avisos',
      texto: expect.stringMatching(/«Seguir avisos».*Es una copia nueva: si el proyecto usa dependencias/),
    })
    // El renglón: la ruta del proyecto (la tarjeta, el aviso y «no repetir» no cambian) y la carpeta de la copia.
    const { momentos } = await m.archivo.leer()
    expect(momentos.map((r) => [r.proyecto?.ruta, r.paso?.carpeta, r.copia, r.resultado])).toEqual([
      [ALFA, 'galeria', undefined, 'arranco'],
      [ALFA, 'avisos', 'C:\\Datos\\copias\\avisos', 'arranco'],
    ])
    // Con dos en marcha y «A la vez» en 2, nada más.
    m.pasar()
    await m.a.mirar()
    expect(m.arrancados).toHaveLength(2)
    // Termina la copia: se anota y se cierra; la de la carpeta sigue.
    m.trabajando.delete('C:\\Datos\\copias\\avisos')
    m.pasar()
    await m.a.mirar()
    expect(m.cerradas).toEqual(['C:\\Datos\\copias\\avisos'])
    expect((await m.archivo.leer()).momentos[1]?.termino).toBeDefined()
    // Termina la carpeta: no hay copia que cerrar.
    m.trabajando.delete(ALFA)
    m.pasar()
    await m.a.mirar()
    expect(m.cerradas).toHaveLength(1)
  })

  it('con «A la vez» en 1, o el interruptor apagado, o sin las copias, no abre la copia', async () => {
    for (const o of [
      { ajuste: { aLaVez: 1 } },
      { ajuste: { frentesEnParalelo: false } },
      { copias: null },
    ] as const) {
      const m = armar(o)
      await m.a.mirar()
      m.pasar()
      await m.a.mirar()
      expect(m.arrancados.map((x) => x.lugar)).toEqual([ALFA])
      expect(m.abiertas).toEqual([])
    }
  })

  it('no abre la copia para un frente que choca con el de la carpeta, que no dice qué toca o que no puede (git)', async () => {
    const choca = armar({ pasos: [paso('galeria'), paso('notas'), paso('viejo')] })
    await choca.a.mirar()
    choca.pasar()
    await choca.a.mirar()
    expect(choca.abiertas).toEqual([])
    const noPuede = armar({ copias: { pueden: async () => new Set<string>() } })
    await noPuede.a.mirar()
    noPuede.pasar()
    await noPuede.a.mirar()
    expect(noPuede.abiertas).toEqual([])
  })

  it('con un paso que no es de un frente en la carpeta (la Bandeja), no abre copias; con tu chat, tampoco', async () => {
    const bandeja = armar({
      bandeja: [{ ruta: ALFA, nombre: 'Alfa', preguntas: ['Q-1'], desde: A_LAS_3 - MIN }],
    })
    await bandeja.a.mirar()
    expect(bandeja.arrancados).toEqual([{ lugar: ALFA, texto: null }])
    bandeja.pasar()
    await bandeja.a.mirar()
    expect(bandeja.arrancados).toHaveLength(1)
    // Tu chat trabaja en la carpeta: no se sabe qué toca.
    const tuyo = armar({})
    tuyo.trabajando.add(ALFA)
    await tuyo.a.mirar()
    expect(tuyo.arrancados).toEqual([])
  })

  it('con la copia trabajando y la carpeta libre: un frente que no choca va a la carpeta; la Bandeja y el Núcleo esperan', async () => {
    const m = armar({
      pasos: [paso('galeria'), paso('avisos'), paso('', 'Alfa', { codigo: 'T-9', texto: 'Del núcleo' })],
    })
    await m.a.mirar()
    m.pasar()
    await m.a.mirar()
    expect(m.abiertas).toEqual(['avisos'])
    // Termina Galería en la carpeta; Avisos sigue en su copia. A la mirada siguiente, ni el Núcleo ni la Bandeja.
    m.trabajando.delete(ALFA)
    m.pasar()
    await m.a.mirar()
    expect(m.arrancados).toHaveLength(2)
  })

  it('con una copia que no se pudo juntar (sigue abierta), no toma su frente ni los que chocan con él', async () => {
    const m = armar({ pasos: [paso('avisos'), paso('galeria'), paso('notas')] })
    m.copiasAbiertas.push({ proyecto: ALFA, frente: 'galeria', carpeta: 'C:\\Datos\\copias\\galeria' })
    await m.a.mirar()
    expect(m.arrancados.map((x) => x.texto)).toEqual([expect.stringContaining('«Seguir avisos»')])
    m.pasar()
    await m.a.mirar()
    // Galería tiene copia y Notas choca con ella: nada más.
    expect(m.arrancados).toHaveLength(1)
  })

  it('si no se puede preparar la copia, queda anotado como «fallo» y no se insiste en 12 horas', async () => {
    const m = armar({
      copias: {
        abrir: async () => {
          throw new Error('sin disco')
        },
      },
    })
    await m.a.mirar()
    m.pasar()
    await m.a.mirar()
    const { momentos } = await m.archivo.leer()
    expect(momentos.map((r) => [r.paso?.carpeta, r.resultado])).toEqual([
      ['galeria', 'arranco'],
      ['avisos', 'fallo'],
    ])
    expect(m.arrancados).toHaveLength(1)
    m.pasar()
    await m.a.mirar()
    expect(m.arrancados).toHaveLength(1)
  })
})

// ── Con un repositorio de verdad ─────────────────────────────────────────────────────────────────────────────────

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 })

const frentesMapa = [
  { clave: 'biblioteca', nombre: 'Biblioteca', toca: ['src/biblioteca'], choques: [] },
  { clave: 'avisos', nombre: 'Avisos', toca: ['src/avisos'], choques: [] },
]

let raiz: string
let alfa: string
let datos: string

function git(carpeta: string, args: string[]): string {
  return execFileSync('git', ['-C', carpeta, ...args], { encoding: 'utf8', windowsHide: true })
}

async function escribir(carpeta: string, ruta: string, contenido: string): Promise<void> {
  await mkdir(join(carpeta, ruta, '..'), { recursive: true })
  await writeFile(join(carpeta, ruta), contenido, 'utf8')
}

function commit(carpeta: string, mensaje: string): void {
  git(carpeta, ['add', '-A'])
  git(carpeta, ['commit', '-qm', mensaje])
}

describe('la copia del avance (D-274 › 4 y 6)', () => {
  beforeEach(async () => {
    raiz = await mkdtemp(join(tmpdir(), 'iridium-pa8-git-'))
    alfa = join(raiz, 'Alfa')
    datos = join(raiz, 'datos')
    await mkdir(alfa)
    git(alfa, ['init', '-q', '-b', 'dev'])
    git(alfa, ['config', 'user.name', 'Prueba'])
    git(alfa, ['config', 'user.email', 'prueba@ejemplo.com'])
    git(alfa, ['config', 'core.autocrlf', 'false'])
    await escribir(alfa, 'docs/estado.md', '# Estado\n')
    await escribir(alfa, 'docs/decisiones.md', '# Decisiones\n')
    await escribir(alfa, 'docs/trabajo.md', '# Trabajo\n')
    await escribir(alfa, 'docs/modulos/biblioteca/estado.md', '# Biblioteca\n')
    commit(alfa, 'inicio')
  })
  afterEach(async () => {
    await rm(raiz, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
  })

  function armar(trabajando: Set<string> = new Set()) {
    let ahora = Date.now()
    const mandados: string[] = []
    const olvidadas: string[] = []
    const p = new Paralelo({
      datos,
      trabajando: (r) => [...trabajando].some((t) => t.toLowerCase() === r.toLowerCase()),
      mandar: async (r) => void mandados.push(r),
      aLaVez: async () => 2,
      alCambio: () => {},
      alTerminar: (c) => void olvidadas.push(c),
      ahora: () => ahora,
    })
    return {
      p,
      mandados,
      olvidadas,
      pasar: (ms: number) => {
        ahora += ms
      },
    }
  }

  it('se abre sin mandar nada, marcada del avance; al terminar se junta y se borra sola', async () => {
    const { p, mandados, olvidadas } = armar()
    const c = await p.abrirParaElAvance(alfa, 'biblioteca', frentesMapa)
    expect(mandados).toEqual([])
    expect((await leerArchivoCopias(datos)).copias[0]?.porAvance).toBe(true)
    // La instrucción de la copia y la del proyecto avisan de la otra IA (D-274 › 9).
    expect(await p.instruccion(c.carpeta)).toContain(INSTRUCCION_OTRA_IA)
    expect(await p.instruccion(alfa)).toBe(INSTRUCCION_OTRA_IA)
    await escribir(c.carpeta, 'docs/modulos/biblioteca/estado.md', '# Biblioteca\n\nHecho.\n')
    commit(c.carpeta, 'biblioteca: hecho')
    expect(await p.cerrarDelAvance(c.carpeta)).toBe(true)
    expect(existsSync(c.carpeta)).toBe(false)
    expect(git(alfa, ['log', '--oneline', '-1'])).toContain('biblioteca: hecho')
    const guardado = await leerArchivoCopias(datos)
    expect(guardado.copias).toEqual([])
    expect(guardado.terminadas[0]).toMatchObject({ frente: 'biblioteca', juntado: { commits: 1 } })
    expect(olvidadas).toEqual([c.carpeta])
  })

  it('con algo sin commit o la IA trabajando, queda; una copia a mano nunca la cierra el avance', async () => {
    const trabajando = new Set<string>()
    const { p } = armar(trabajando)
    const c = await p.abrirParaElAvance(alfa, 'biblioteca', frentesMapa)
    await escribir(c.carpeta, 'docs/modulos/biblioteca/nota.md', 'a medias\n')
    expect(await p.cerrarDelAvance(c.carpeta)).toBe(false)
    expect(existsSync(c.carpeta)).toBe(true)
    await rm(join(c.carpeta, 'docs/modulos/biblioteca/nota.md'))
    trabajando.add(c.carpeta)
    expect(await p.cerrarDelAvance(c.carpeta)).toBe(false)
    trabajando.clear()
    // A mano: Trabajar en paralelo.
    const aMano = await p.empezar(alfa, 'avisos', frentesMapa)
    expect(await p.cerrarDelAvance(aMano.carpeta)).toBe(false)
    expect(existsSync(aMano.carpeta)).toBe(true)
    // La del avance, ya limpia, sí.
    expect(await p.cerrarDelAvance(c.carpeta)).toBe(true)
  })

  it('la que quedó a medio borrar (Iridium se actualizó mientras la borraba) se termina de borrar', async () => {
    const { p } = armar()
    const c = await p.abrirParaElAvance(alfa, 'biblioteca', frentesMapa)
    await escribir(c.carpeta, 'docs/modulos/biblioteca/estado.md', '# Biblioteca\n\nHecho.\n')
    commit(c.carpeta, 'biblioteca: hecho')
    await p.alTerminarTurno(c.carpeta)
    // El corte: se fue el `.git` de la copia y quedó `node_modules`.
    await escribir(c.carpeta, 'node_modules/x/index.js', 'x\n')
    await rm(join(c.carpeta, '.git'), { force: true })
    expect(await p.cerrarDelAvance(c.carpeta)).toBe(true)
    expect(existsSync(c.carpeta)).toBe(false)
    expect(git(alfa, ['branch', '--list', 'paralelo/*']).trim()).toBe('')
    expect((await leerArchivoCopias(datos)).copias).toEqual([])
    expect(git(alfa, ['log', '--oneline', '-1'])).toContain('biblioteca: hecho')
    // Y la que perdió la carpeta entera, con su rama ya juntada, también.
    const otra = await p.abrirParaElAvance(alfa, 'avisos', frentesMapa)
    await rm(otra.carpeta, { recursive: true, force: true })
    expect(await p.cerrarDelAvance(otra.carpeta)).toBe(true)
    expect((await leerArchivoCopias(datos)).copias).toEqual([])
  })

  it('si le escribís, pasa a ser tuya: ni el avance ni la vuelta la cierran', async () => {
    const { p, pasar } = armar()
    const c = await p.abrirParaElAvance(alfa, 'biblioteca', frentesMapa)
    await p.delUsuario(c.carpeta)
    expect((await leerArchivoCopias(datos)).copias[0]?.porAvance).toBeUndefined()
    expect(await p.cerrarDelAvance(c.carpeta)).toBe(false)
    pasar(CERRAR_QUIETA_MS + 1)
    await p.vuelta()
    expect(existsSync(c.carpeta)).toBe(true)
  })

  it('la vuelta cierra una copia del avance quieta pasado un rato (Iridium se cerró en el medio), no antes', async () => {
    const { p, pasar } = armar()
    const c = await p.abrirParaElAvance(alfa, 'biblioteca', frentesMapa)
    await p.vuelta()
    expect(existsSync(c.carpeta)).toBe(true)
    pasar(CERRAR_QUIETA_MS)
    await p.vuelta()
    expect(existsSync(c.carpeta)).toBe(false)
  })

  it('copias.json guarda porAvance y lo lee solo si es true', () => {
    const texto = JSON.stringify({
      version: 1,
      copias: [
        { proyecto: 'a', frente: 'b', carpeta: 'c', rama: 'r', base: 'dev', desde: 1, porAvance: true },
        { proyecto: 'a', frente: 'd', carpeta: 'e', rama: 'r', base: 'dev', desde: 1, porAvance: 'si' },
      ],
      terminadas: [],
    })
    expect(leerCopias(texto).copias.map((c) => c.porAvance)).toEqual([true, undefined])
  })
})
