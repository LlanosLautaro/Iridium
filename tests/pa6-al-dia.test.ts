// PA-I6 (En paralelo, parte 3; T-157, D-254 › 7, 10 y 11): lo que se pone al día con las copias. El chat del proyecto
// recibe en su instrucción qué frentes se juntaron y el `estado.md` general todavía no cuenta; el avance solo no toma el
// proyecto mientras trabaja la IA de una copia, ni un frente con copia o que choca con una; `copias.json` guarda los
// commits juntados para Novedades (NV-I2), también después de terminar; y la tarjeta de Inicio cuenta las IA.
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { enParaleloDe, trabajandoEn } from '../src/compartido/avanzando'
import type { AjusteAvance, FichaSesion, UsoSuscripcion } from '../src/compartido/puente'
import { AvanceSolo } from '../src/main/app/avance'
import { INSTRUCCION_OTRA_IA, Paralelo } from '../src/main/app/paralelo'
import { AJUSTE_AVANCE_INICIAL, type PasoSolo } from '../src/main/core/avance'
import {
  escribirCopias,
  frenteHecho,
  frentesFueraDelAvance,
  instruccionPonerseAlDia,
  juntadosSinContar,
  leerCopias,
  MAXIMO_HECHOS,
  SIN_COPIAS,
  sumarHechos,
} from '../src/main/core/paralelo'
import { ArchivoArranques } from '../src/main/infra/arranques'
import {
  crearCopia,
  leerArchivoCopias,
  marcaDeJuntar,
  mismaRuta,
  traerALaCopia,
  ultimoCambioDeEstado,
} from '../src/main/infra/copias'

const frentes = [
  { clave: 'biblioteca', nombre: 'Biblioteca', toca: ['src/biblioteca'], choques: [] },
  {
    clave: 'avisos',
    nombre: 'Avisos',
    toca: ['src/avisos', 'src/compartido'],
    choques: [{ clave: 'galeria', en: ['src/compartido'] }],
  },
  {
    clave: 'galeria',
    nombre: 'Galería',
    toca: ['src/compartido'],
    choques: [{ clave: 'avisos', en: ['src/compartido'] }],
  },
]

describe('lo que se calcula sin disco', () => {
  it('el avance deja afuera los frentes con copia y los que chocan con una, de los dos lados', () => {
    expect(frentesFueraDelAvance(frentes, [])).toEqual([])
    expect(frentesFueraDelAvance(frentes, ['biblioteca'])).toEqual(['biblioteca'])
    expect(frentesFueraDelAvance(frentes, ['avisos']).sort()).toEqual(['avisos', 'galeria'])
    expect(frentesFueraDelAvance(frentes, ['galeria']).sort()).toEqual(['avisos', 'galeria'])
    // Un choque que solo dice uno de los dos lados también cuenta.
    const unLado = [
      { clave: 'a', choques: [{ clave: 'b' }] },
      { clave: 'b', choques: [] },
    ]
    expect(frentesFueraDelAvance(unLado, ['b']).sort()).toEqual(['a', 'b'])
  })

  it('los juntados sin contar: después del último commit de estado.md, sin repetir y en orden', () => {
    const j = [
      { frente: 'avisos', juntado: { cuando: 300 } },
      { frente: 'biblioteca', juntado: { cuando: 200 } },
      { frente: 'galeria', juntado: { cuando: 50 } },
      { frente: 'notas' },
      { frente: 'biblioteca', juntado: { cuando: 250 } },
    ]
    expect(juntadosSinContar(j, 100)).toEqual(['biblioteca', 'avisos'])
    expect(juntadosSinContar(j, 300)).toEqual([])
    // Sin git o sin un estado.md commiteado no se pide nada: no hay con qué comparar.
    expect(juntadosSinContar(j, null)).toEqual([])
  })

  it('la instrucción, con uno y con varios', () => {
    expect(instruccionPonerseAlDia([])).toBeNull()
    expect(instruccionPonerseAlDia(['biblioteca'])).toBe(
      'Se juntó el frente en paralelo biblioteca con el proyecto: al empezar, pasa a «En qué estamos ahora» del ' +
        '`estado.md` general lo que cerró (`docs/modulos/biblioteca/estado.md` › En qué estamos) y pon al día su ' +
        'fila en «Módulos»; sigue «En una copia en paralelo» del framework.',
    )
    const varios = instruccionPonerseAlDia(['biblioteca', 'avisos', 'galeria'])
    expect(varios).toContain(
      'Se juntaron los frentes en paralelo biblioteca, avisos y galeria con el proyecto',
    )
    expect(varios).toContain('lo que cerraron')
    expect(varios).toContain('sus filas')
  })

  it('los commits juntados se suman sin repetir y con un tope', () => {
    expect(sumarHechos(undefined, ['a1b2c3d', 'b1b2c3d'])).toEqual(['a1b2c3d', 'b1b2c3d'])
    expect(sumarHechos(['a1b2c3d'], ['a1b2c3d', 'c1b2c3d'])).toEqual(['a1b2c3d', 'c1b2c3d'])
    const muchos = Array.from({ length: MAXIMO_HECHOS + 5 }, (_, i) => i.toString(16).padStart(7, '0'))
    const r = sumarHechos([], muchos)
    expect(r).toHaveLength(MAXIMO_HECHOS)
    expect(r.at(-1)).toBe(muchos.at(-1))
  })

  it('copias.json guarda lo juntado y los commits, también de las terminadas; lo que no es un hash queda afuera', () => {
    const texto = JSON.stringify({
      version: 1,
      copias: [
        {
          proyecto: 'C:\\P\\Alfa',
          frente: 'biblioteca',
          carpeta: 'C:\\D\\copias\\alfa\\biblioteca',
          rama: 'paralelo/biblioteca',
          base: 'dev',
          desde: 1,
          juntado: { cuando: 5, commits: 2 },
          hechos: ['abcdef1', 'no es un hash', 3, 'ABCDEF2'],
        },
      ],
      terminadas: [
        {
          proyecto: 'C:\\P\\Alfa',
          frente: 'avisos',
          carpeta: 'C:\\D\\copias\\alfa\\avisos',
          cuando: 9,
          juntado: { cuando: 8, commits: 1 },
          hechos: ['1234567'],
        },
        {
          proyecto: 'C:\\P\\Alfa',
          frente: 'notas',
          carpeta: 'C:\\D\\n',
          cuando: 9,
          juntado: 'mal',
          hechos: [],
        },
      ],
    })
    const d = leerCopias(texto)
    expect(d.copias[0]?.hechos).toEqual(['abcdef1', 'ABCDEF2'])
    expect(d.copias[0]?.juntado).toEqual({ cuando: 5, commits: 2 })
    expect(d.terminadas[0]).toMatchObject({ juntado: { cuando: 8, commits: 1 }, hechos: ['1234567'] })
    expect(d.terminadas[1]).toEqual({
      proyecto: 'C:\\P\\Alfa',
      frente: 'notas',
      carpeta: 'C:\\D\\n',
      cuando: 9,
    })
    expect(leerCopias(escribirCopias(d))).toEqual(d)
    // Un copias.json de PA-I5, sin lo nuevo, se lee igual.
    expect(leerCopias(escribirCopias(SIN_COPIAS))).toEqual(SIN_COPIAS)
  })

  it('el frente de una copia está hecho cuando no le queda ningún paso ni rama por hacer (PA-9)', () => {
    type Paso = { marca: string; ramas: Paso[] }
    const p = (marca: string, ramas: Paso[] = []): Paso => ({ marca, ramas })

    expect(frenteHecho([])).toBe(false)
    expect(frenteHecho([p('hecho'), p('descartado')])).toBe(true)
    expect(frenteHecho([p('hecho'), p('viene')])).toBe(false)
    expect(frenteHecho([p('hecho', [p('viene')])])).toBe(false)
    expect(frenteHecho([p('hecho', [p('hecho')]), p('otro')])).toBe(true)
  })

  it('la tarjeta de Inicio cuenta la IA del proyecto y las de sus copias, no la del avance solo', () => {
    const ficha = (ruta: string, cambio: Partial<FichaSesion> = {}): FichaSesion => ({
      ruta,
      estado: 'trabajando',
      preguntas: [],
      motivo: null,
      ...cambio,
    })
    const fichas = [
      ficha('C:\\P\\Alfa'),
      ficha('C:\\D\\copias\\alfa\\biblioteca', { deProyecto: 'C:\\P\\Alfa' }),
      ficha('C:\\D\\copias\\alfa\\avisos', { deProyecto: 'c:\\p\\alfa' }),
      ficha('C:\\D\\copias\\alfa\\notas', { deProyecto: 'C:\\P\\Alfa', estado: 'terminada' }),
      ficha('C:\\D\\copias\\beta\\x', { deProyecto: 'C:\\P\\Beta' }),
    ]
    expect(enParaleloDe(fichas, 'C:\\P\\Alfa')).toBe(2)
    expect(enParaleloDe(fichas, 'C:\\P\\Gamma')).toBe(0)
    expect(trabajandoEn(ficha('C:\\P\\Alfa'), 2)).toBe(3)
    expect(trabajandoEn(ficha('C:\\P\\Alfa', { estado: 'terminada' }), 1)).toBe(1)
    expect(trabajandoEn(ficha('C:\\P\\Alfa', { avance: 'Ver las fotos' }), 1)).toBe(1)
    expect(trabajandoEn(null, 0)).toBe(0)
  })
})

// Con git de verdad y la suite entera a la vez, cada prueba tarda varios segundos.
vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 })

// ── Con un repositorio de verdad ─────────────────────────────────────────────────────────────────────────────────

let raiz: string
let alfa: string
let datos: string

function git(carpeta: string, args: string[], env: Record<string, string> = {}): string {
  return execFileSync('git', ['-C', carpeta, ...args], {
    encoding: 'utf8',
    windowsHide: true,
    env: { ...process.env, ...env },
  })
}

async function escribir(carpeta: string, ruta: string, contenido: string): Promise<void> {
  await mkdir(join(carpeta, ruta, '..'), { recursive: true })
  await writeFile(join(carpeta, ruta), contenido, 'utf8')
}

function commit(carpeta: string, mensaje: string, env: Record<string, string> = {}): void {
  git(carpeta, ['add', '-A'])
  git(carpeta, ['commit', '-qm', mensaje], env)
}

beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-pa6-'))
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

describe('el chat del proyecto se pone al día (D-254 › 7)', () => {
  function armar(ultimoEstado?: () => number | null) {
    const ahora = Date.now()
    const p = new Paralelo({
      datos,
      trabajando: () => false,
      mandar: async () => {},
      aLaVez: async () => 2,
      alCambio: () => {},
      ahora: () => ahora,
      ...(ultimoEstado ? { ultimoEstado: async () => ultimoEstado() } : {}),
    })
    return { p }
  }

  it('sin nada juntado no dice nada; después de juntar, sí; con el estado.md commiteado después, ya no', async () => {
    const { p } = armar()
    const c = await p.empezar(alfa, 'biblioteca', frentes)
    expect(await p.instruccion(alfa)).toBe(INSTRUCCION_OTRA_IA)
    await escribir(c.carpeta, 'docs/modulos/biblioteca/estado.md', '# Biblioteca\n\nHecho: la lista.\n')
    commit(c.carpeta, 'biblioteca: la lista')
    await p.alTerminarTurno(c.carpeta)
    expect(await p.instruccion(alfa)).toContain('Se juntó el frente en paralelo biblioteca')
    // La de la copia sigue siendo la suya.
    expect(await p.instruccion(c.carpeta)).toContain('Trabajas en una copia del proyecto')
    // El chat del proyecto pasa lo cerrado al estado.md general y lo commitea (un minuto después).
    await escribir(alfa, 'docs/estado.md', '# Estado\n\nBiblioteca: la lista.\n')
    const despues = new Date(Date.now() + 60_000).toISOString()
    commit(alfa, 'al día', { GIT_COMMITTER_DATE: despues, GIT_AUTHOR_DATE: despues })
    expect(await ultimoCambioDeEstado(alfa)).toBeGreaterThan(Date.now())
    expect(await p.instruccion(alfa)).toBe(INSTRUCCION_OTRA_IA)
  })

  it('lo juntado de una copia ya terminada también cuenta, con sus commits para Novedades', async () => {
    const { p } = armar(() => 0)
    const c = await p.empezar(alfa, 'biblioteca', frentes)
    await escribir(c.carpeta, 'docs/modulos/biblioteca/estado.md', '# Biblioteca\n\nUno.\n')
    commit(c.carpeta, 'biblioteca: uno')
    await p.alTerminarTurno(c.carpeta)
    const hecho1 = git(alfa, ['rev-parse', 'HEAD']).trim()
    // El último commit, sin juntar todavía: lo junta Terminar.
    await escribir(c.carpeta, 'docs/modulos/biblioteca/estado.md', '# Biblioteca\n\nDos.\n')
    commit(c.carpeta, 'biblioteca: dos')
    const hecho2 = git(c.carpeta, ['rev-parse', 'HEAD']).trim()
    await p.terminar(c.carpeta)
    expect(git(alfa, ['rev-parse', 'HEAD']).trim()).toBe(hecho2)
    const d = await leerArchivoCopias(datos)
    expect(d.copias).toEqual([])
    expect(d.terminadas[0]).toMatchObject({ frente: 'biblioteca', juntado: { commits: 1 } })
    expect(d.terminadas[0]?.hechos).toEqual([hecho1, hecho2])
    expect(await p.instruccion(alfa)).toContain('Se juntó el frente en paralelo biblioteca')
  })

  it('un proyecto sin estado.md commiteado (o sin git) no recibe nada', async () => {
    expect(await ultimoCambioDeEstado(join(raiz, 'no-existe'))).toBeNull()
    const { p } = armar(() => null)
    const c = await p.empezar(alfa, 'biblioteca', frentes)
    await escribir(c.carpeta, 'docs/modulos/biblioteca/estado.md', '# Biblioteca\n\nUno.\n')
    commit(c.carpeta, 'biblioteca: uno')
    await p.alTerminarTurno(c.carpeta)
    expect(await p.instruccion(alfa)).toBe(INSTRUCCION_OTRA_IA)
  })
})

describe('el avance solo con las copias (D-254 › 10)', () => {
  it('fueraDelAvance: el proyecto con la IA de una copia trabajando y los frentes que no toma', async () => {
    const trabajando = new Set<string>()
    const p = new Paralelo({
      datos,
      trabajando: (r) => [...trabajando].some((t) => mismaRuta(t, r)),
      mandar: async () => {},
      aLaVez: async () => 2,
      alCambio: () => {},
    })
    expect(await p.fueraDelAvance(async () => frentes)).toEqual({
      trabajando: [],
      frentes: [],
      quietas: [],
      chocan: [],
    })
    const c = await p.empezar(alfa, 'avisos', frentes)
    // Con su IA quieta, la copia va en `quietas`: el enjambre sigue en ella (T-258).
    expect(await p.fueraDelAvance(async () => frentes)).toEqual({
      trabajando: [],
      frentes: [{ ruta: alfa, carpetas: ['avisos', 'galeria'] }],
      quietas: [{ ruta: alfa, frente: 'avisos', carpeta: c.carpeta }],
      chocan: [],
    })
    trabajando.add(c.carpeta)
    expect((await p.fueraDelAvance(async () => frentes)).trabajando).toEqual([alfa])
    expect((await p.fueraDelAvance(async () => frentes)).quietas).toEqual([])
    // Si el mapa no se puede leer, quedan afuera al menos los frentes con copia.
    const sinMapa = await p.fueraDelAvance(async () => {
      throw new Error('sin docs')
    })
    expect(sinMapa.frentes).toEqual([{ ruta: alfa, carpetas: ['avisos'] }])
  })

  describe('AvanceSolo', () => {
    let dir: string
    beforeEach(async () => {
      dir = await mkdtemp(join(tmpdir(), 'iridium-pa6-avance-'))
    })
    afterEach(async () => {
      await rm(dir, { recursive: true, force: true })
    })
    const A_LAS_3 = new Date(2026, 11, 3, 15, 0).getTime()
    const ajuste: AjusteAvance = { ...AJUSTE_AVANCE_INICIAL, prendido: true, aLaVez: 4 }
    const uso: UsoSuscripcion = {
      cincoHoras: { usado: 10, libera: A_LAS_3 + 3_600_000, agotada: false },
      semana: { usado: 30, libera: null, agotada: false },
      ritmo: null,
      leido: A_LAS_3,
    }
    const paso = (proyecto: string, carpeta: string): PasoSolo => ({
      ruta: `C:\\P\\${proyecto}`,
      proyecto,
      frente: carpeta,
      carpeta,
      texto: `Seguir ${carpeta} de ${proyecto}`,
      tamano: 'chico',
      linea: 7,
      enCurso: true,
      actualizado: A_LAS_3 - 86_400_000,
    })

    function armar(fuera: { trabajando: string[]; frentes: { ruta: string; carpetas: string[] }[] }) {
      let ahora = A_LAS_3
      const arrancados: string[] = []
      const a = new AvanceSolo({
        ajuste: async () => ajuste,
        apagados: async () => ({ proyectos: [], frentes: [] }),
        usoActual: () => uso,
        leerUso: async () => uso,
        bandeja: async () => [],
        pasos: async () => [
          paso('Alfa', 'avisos'),
          paso('Alfa', 'galeria'),
          paso('Alfa', 'biblioteca'),
          paso('Beta', 'notas'),
        ],
        enMarcha: () => [],
        paralelo: async () => fuera,
        sesionLista: async () => true,
        arrancar: async (ruta, _m, texto) => void arrancados.push(`${ruta.replace('C:\\P\\', '')}: ${texto}`),
        archivo: new ArchivoArranques(join(dir, 'arranques.json')),
        segundosSinUsar: () => 0,
        ahora: () => ahora,
      })
      const pasar = () => {
        ahora += 60_000
      }
      return { a, arrancados, pasar }
    }

    it('no toma el frente con copia ni el que choca con ella; sí otro frente del mismo proyecto', async () => {
      const { a, arrancados, pasar } = armar({
        trabajando: [],
        frentes: [{ ruta: 'c:/p/alfa/', carpetas: ['avisos', 'galeria'] }],
      })
      await a.mirar()
      expect(arrancados).toHaveLength(1)
      expect(arrancados[0]).toMatch(/^Alfa: .*biblioteca/)
      pasar()
      await a.mirar()
      expect(arrancados[1]).toMatch(/^Beta: /)
    })

    it('con la IA de una copia trabajando, el proyecto cuenta como con una sesión en marcha', async () => {
      const { a, arrancados, pasar } = armar({
        trabajando: ['C:\\P\\Alfa'],
        frentes: [{ ruta: 'C:\\P\\Alfa', carpetas: ['avisos'] }],
      })
      await a.mirar()
      pasar()
      await a.mirar()
      expect(arrancados).toHaveLength(1)
      expect(arrancados[0]).toMatch(/^Beta: /)
    })
  })
})

describe('casos raros de la parte 3 (calidad)', () => {
  it('Iridium se cerró con un merge a medias en la copia: la vuelta siguiente lo deshace y después junta', async () => {
    const c = await crearCopia(datos, alfa, 'biblioteca')
    await escribir(alfa, 'docs/modulos/biblioteca/notas.md', 'del proyecto\n')
    commit(alfa, 'el proyecto')
    // El merge empezó y no terminó (Iridium se cerró en el medio): queda MERGE_HEAD, con la marca de que era suyo.
    await writeFile(await marcaDeJuntar(c.carpeta), '')
    git(c.carpeta, ['merge', '--no-commit', '--no-ff', 'dev'])
    expect(git(c.carpeta, ['rev-parse', '-q', '--verify', 'MERGE_HEAD']).trim()).not.toBe('')
    expect(await traerALaCopia(c)).toMatchObject({ resultado: 'espera' })
    expect(() => git(c.carpeta, ['rev-parse', '-q', '--verify', 'MERGE_HEAD'])).toThrow()
    expect(await traerALaCopia(c)).toMatchObject({ resultado: 'juntado', commits: 1 })
  })

  it('el proyecto se borró o se movió con una copia abierta: la vuelta no se rompe y nada se toca', async () => {
    const registro: string[] = []
    const p = new Paralelo({
      datos,
      trabajando: () => false,
      mandar: async () => {},
      aLaVez: async () => 2,
      alCambio: () => {},
      registrar: (t) => registro.push(t),
    })
    const c = await p.empezar(alfa, 'biblioteca', frentes)
    await rm(alfa, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
    await expect(p.vuelta()).resolves.toBeUndefined()
    expect(registro.some((t) => t.includes('espera para juntar'))).toBe(true)
    expect(await p.instruccion(alfa)).toBe(INSTRUCCION_OTRA_IA)
    expect((await p.fueraDelAvance(async () => [])).frentes).toEqual([
      { ruta: alfa, carpetas: ['biblioteca'] },
    ])
    expect(p.deQuien(c.carpeta)?.proyecto).toBe(alfa)
  })
})
