// T-431 (Frentes): lo pesado que git ignora y se copiaría antes de cada turno se le dice a la IA, que lo pasa a `arma` si se
// vuelve a armar; un encargo que ya trabaja lo puede pasar; y Frentes › Ahora dice quién ocupa más cerca del tope.
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Encargos } from '../src/main/app/encargos'
import { Paralelo } from '../src/main/app/paralelo'
import {
  type Borrador,
  cambiar,
  type DatosEncargos,
  dejar,
  type Encargo,
  empezo,
  SIN_ENCARGOS,
} from '../src/main/core/encargos'
import { mensajeParaSeguir } from '../src/main/core/encargos-textos'
import { elQueMasOcupa } from '../src/main/core/papelera'
import { agruparPesadas } from '../src/main/core/pesadas'
import { enPapelera } from '../src/main/infra/papelera'
import { repoModelo } from './preparar/repo-modelo'

const git = (en: string, ...args: string[]) =>
  execFileSync('git', args, { cwd: en, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()

describe('qué carpetas se nombran', () => {
  const a = (relativa: string, bytes: number, entrega = false) => ({ relativa, bytes, entrega })

  it('la que git ignora, o la que nombró si está adentro; nunca una que git guarda ni un nivel', () => {
    const archivos = [
      a('Juego/Builds/v1/x.pak', 90),
      a('Juego/Builds/v1/y.pak', 30),
      a('Juego/Codigo/z.cpp', 500),
      a('Juego/Mapas/uno.umap', 500),
    ]
    const ignora = ['Juego/Builds', 'Juego/Mapas']
    expect(agruparPesadas(archivos, ignora, ['Juego'], 100)).toEqual([{ ruta: 'Juego/Builds', bytes: 120 }])
    expect(agruparPesadas(archivos, ignora, ['juego/builds/V1'], 100)).toEqual([
      { ruta: 'Juego/Builds/v1', bytes: 120 },
    ])
  })

  it('muchas chicas juntas también pesan, y se nombra la carpeta que comparten', () => {
    const versiones = [1, 2, 3].map((n) => a(`Juego/Builds/v${n}/x.pak`, 40))
    const cada = [1, 2, 3].map((n) => `Juego/Builds/v${n}`)
    expect(agruparPesadas(versiones, cada, ['Juego'], 100)).toEqual([{ ruta: 'Juego/Builds', bytes: 120 }])
    const sueltos = [a('Juego/a.pak', 60), a('Juego/b.pak', 60)]
    expect(agruparPesadas(sueltos, ['Juego/a.pak', 'Juego/b.pak'], ['Juego'], 100)).toEqual([
      { ruta: 'Juego', bytes: 120 },
    ])
    expect(agruparPesadas(versiones.slice(1), cada, ['Juego'], 100)).toEqual([])
  })
})

describe('pasar algo a `arma` con el encargo trabajando', () => {
  const borrador = (mas: Partial<Borrador>): Borrador => ({
    proyecto: 'C:/Alfa',
    frente: 'armas',
    titulo: 'Armar',
    lograr: 'x',
    sabe: '',
    comprobar: 'y',
    noTocar: '',
    cambia: [],
    trae: [],
    entrega: [],
    motor: false,
    tamano: 'chico',
    despuesDe: [],
    ...mas,
  })
  const con = (d: DatosEncargos, b: Borrador): DatosEncargos => {
    const r = dejar(d, b, 1)
    if (!r.ok) throw new Error(r.falta.join())
    const id = r.datos.encargos.at(-1)?.id as string
    return empezo(r.datos, id, { copia: `C:/${id}` }, 2)
  }

  it('otro en marcha que ya cambiaba lo mismo no lo frena; algo nuevo, sí', () => {
    const uno = con(SIN_ENCARGOS, borrador({ cambia: ['Builds'] }))
    const dos = con(uno, borrador({ frente: 'mapa', cambia: ['Builds'] }))
    expect(cambiar(dos, 'E-1', { arma: ['Builds'] }, 3).ok).toBe(true)
    const aparte = con(uno, borrador({ frente: 'mapa', cambia: ['Otra'] }))
    expect(cambiar(aparte, 'E-1', { arma: ['Otra'] }, 3).ok).toBe(false)
  })

  it('quien sigue en otra conversación sabe qué se copia, hasta que lo pasa a `arma`', () => {
    const d = con(SIN_ENCARGOS, borrador({ cambia: ['Builds'] }))
    const e = { ...(d.encargos[0] as Encargo), pesado: { dichas: ['Builds'] } }
    expect(mensajeParaSeguir(e, d)).toMatch(/copia antes `Builds`/)
    expect(mensajeParaSeguir({ ...e, arma: ['Builds'] }, d)).not.toContain('copia antes')
  })
})

describe('quién ocupa más', () => {
  const ficha = (antes: string | undefined, partes: Record<string, number>) => ({
    proyecto: 'C:/Alfa',
    cuando: 1,
    bytes: Object.values(partes).reduce((t, b) => t + b, 0),
    partes: new Map(Object.entries(partes)),
    ...(antes ? { antes } : {}),
  })
  it('cuenta una vez lo compartido, y solo cerca del tope', () => {
    const fichas = [
      ficha('E-1', { a: 50, b: 5 }),
      ficha('E-1', { a: 50, c: 5 }),
      ficha('E-2', { d: 55 }),
      ficha('E-1', {}),
      ficha(undefined, { e: 10 }),
    ]
    expect(elQueMasOcupa(fichas, 150)).toMatchObject({ encargo: 'E-1', bytes: 60, copias: 2, total: 125 })
    expect(elQueMasOcupa(fichas, 200)).toBeNull()
    expect(elQueMasOcupa([ficha(undefined, { e: 100 })], 100)).toBeNull()
  })
})

describe('con repositorios y copias de verdad', { timeout: 90_000 }, () => {
  const HOJA = 'docs/modulos/armas/hoja.md'
  let raiz: string
  let alfa: string
  let datos: string
  let ocupadas: Set<string>
  let lanzadas: string[]
  const mandados: string[] = []
  let paralelo: Paralelo
  let encargos: Encargos

  const escribir = async (en: string, ruta: string, texto: string) => {
    await mkdir(dirname(join(en, ruta)), { recursive: true })
    await writeFile(join(en, ruta), texto)
  }
  const guardar = async (en: string, ruta: string, texto: string) => {
    await escribir(en, ruta, texto)
    git(en, 'add', '--', ruta)
    git(en, 'commit', '-m', 'algo')
  }
  const datosDe = async (): Promise<DatosEncargos> =>
    JSON.parse(await readFile(join(datos, 'encargos.json'), 'utf8'))
  const encargoDe = async (id: string) => (await datosDe()).encargos.find((x) => x.id === id) as Encargo
  const turno = (en: string, accion: string, mas: Record<string, unknown> = {}) =>
    encargos.paraIa(en, 'turno', { accion, ...mas })
  /** Lo que guardó la papelera antes de cada entrega. */
  const guardados = async () =>
    (await enPapelera(paralelo.carpetaPapelera(alfa))).flatMap((f) => f.nombres).sort()

  async function abrir(topePapelera?: number): Promise<void> {
    paralelo = new Paralelo({
      datos,
      trabajando: (r) => ocupadas.has(r),
      tomada: (p) => encargos.tomada(p),
      mandar: async () => {},
      aLaVez: async () => 4,
      alCambio: () => {},
    })
    await paralelo.iniciar()
    let pid = 100
    encargos = new Encargos({
      datos,
      proyectos: async () => [alfa],
      paralelo,
      ocupada: (c) => ocupadas.has(c),
      chatDe: () => null,
      mandar: async (carpeta, texto) => {
        mandados.push(texto)
        ocupadas.add(carpeta)
        return true
      },
      detener: async (c) => {
        ocupadas.delete(c)
      },
      aLaVez: async () => 4,
      otrosTrabajando: () => 0,
      hayUso: () => true,
      registrar: () => {},
      esperaHerramientaMs: 30_000,
      ...(topePapelera === undefined ? {} : { topePapelera }),
      programas: {
        procesos: async () => [],
        lanzarPrograma: async (_: string, o: { orden: string }) => {
          lanzadas.push(o.orden)
          return { ...o, pid: pid++, nacio: pid, salida: join(datos, 'x.log'), hijos: [], lanzado: 1 }
        },
        mirarPrograma: async () => ({ abierto: true, ordenTermino: false, hijos: [], quedan: [] }),
        esperarPrograma: async () => ({ abierto: true, ordenTermino: false, hijos: [], quedan: [] }),
        cerrarPrograma: async () => ({ abierto: false, ordenTermino: true, hijos: [], quedan: [] }),
        salidaDe: async () => '',
        sinAnotar: async () => [],
        limpiarProgramas: async () => {},
      } as never,
    })
    await encargos.iniciar()
  }

  /** Deja un encargo y devuelve su copia, con la hoja ya guardada. */
  let dejado = ''
  async function encargar(frente: string, mas: Record<string, unknown>): Promise<string> {
    const r = await encargos.paraIa(alfa, 'encargo', {
      frente,
      titulo: `Lo de ${frente}`,
      lograr: 'Que ande',
      comprobar: 'Abrirlo',
      ...mas,
    })
    expect(r.texto).toMatch(/Quedó E-\d/)
    dejado = r.texto
    const id = /E-\d+/.exec(r.texto)?.[0] as string
    const copia = await vi.waitFor(
      async () => {
        const e = await encargoDe(id)
        expect(e.estado).toBe('trabajando')
        return e.copia as string
      },
      { timeout: 20_000, interval: 50 },
    )
    if (frente === 'armas') await guardar(copia, HOJA, 'medidas')
    return copia
  }

  const muestra = repoModelo(async (en) => {
    for (const f of ['armas', 'mapa']) await escribir(en, `docs/modulos/${f}/estado.md`, `# ${f}\n`)
    await escribir(en, '.gitignore', 'pesados/\n')
    git(en, 'init', '-b', 'dev')
    git(en, 'config', 'user.email', 'prueba@ejemplo.com')
    git(en, 'config', 'user.name', 'Prueba')
    git(en, 'config', 'core.autocrlf', 'false')
    git(en, 'add', '-A')
    git(en, 'commit', '-m', 'primero')
  })
  beforeEach(async () => {
    raiz = await mkdtemp(join(tmpdir(), 'iridium-t431-'))
    alfa = join(raiz, 'Alfa')
    datos = join(raiz, 'datos')
    ocupadas = new Set()
    lanzadas = []
    mandados.length = 0
    await mkdir(datos, { recursive: true })
    await muestra(alfa)
    // Con este tope, pesa desde 100 bytes.
    await abrir(4000)
    await escribir(alfa, 'pesados/version/juego.exe', 'x'.repeat(300))
    await escribir(alfa, 'pesados/chica/a.bin', 'a')
  })
  afterEach(async () => {
    encargos.cerrando()
    await vi.waitFor(() => rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }), {
      timeout: 15_000,
      interval: 300,
    })
  })

  const VERSION = 'pesados/version'
  const vuelta = async (c: string, mas: Record<string, unknown> = {}) => {
    const r = await turno(c, 'pedir', mas)
    expect(r.texto).toContain('Tienes la carpeta')
    expect((await turno(c, 'soltar')).ok).toBe(true)
    return r.texto
  }

  it('al dejarlo y al cambiarlo, el chat sabe qué carpeta, cuánto pesa y cuándo va en `arma`', async () => {
    await encargar('armas', { cambia: [VERSION, 'pesados/chica'] })
    expect(dejado).toContain('`pesados/version` (300 bytes)')
    expect(dejado).toMatch(/se vuelve a armar[\s\S]*`arma`[\s\S]*nadie puede rehacer/)
    expect(dejado).not.toContain('chica')
    const r = await encargos.paraIa(alfa, 'encargo', { accion: 'cambiar', id: 'E-1', sabe: 'algo' })
    expect(r.texto).toContain('`pesados/version` (300 bytes)')
  })

  it('una chica, una que guarda git o una que ya está en `arma` no avisa', async () => {
    await guardar(alfa, 'guardada/grande.txt', 'x'.repeat(900))
    const c = await encargar('armas', { cambia: ['pesados/chica', 'guardada', VERSION], arma: [VERSION] })
    expect(dejado).not.toContain('Pesa mucho')
    expect(await vuelta(c)).not.toContain('Pesa mucho')
    expect(await guardados()).toEqual(['pesados/chica/a.bin'])
  })

  it('al darle la carpeta se lo dice al frente, una vez; sin pasarla, se sigue copiando', async () => {
    const c = await encargar('armas', { cambia: [VERSION] })
    expect(await vuelta(c)).toContain('`pesados/version` (300 bytes)')
    expect(await vuelta(c)).not.toContain('Pesa mucho')
    expect(await guardados()).toEqual([`${VERSION}/juego.exe`, `${VERSION}/juego.exe`])
  })

  it('el chat lo pasa con el encargo trabajando y vale desde el próximo turno; el nivel se sigue copiando', async () => {
    await escribir(alfa, `${VERSION}/nivel.umap`, 'nivel')
    const c = await encargar('armas', { cambia: [VERSION] })
    await vuelta(c)
    const r = await encargos.paraIa(alfa, 'encargo', { accion: 'cambiar', id: 'E-1', arma: [VERSION] })
    expect(r.ok).toBe(true)
    expect(r.texto).toContain('Desde el próximo turno')
    expect(r.texto).not.toContain('Pesa mucho')
    await vuelta(c)
    const fichas = await enPapelera(paralelo.carpetaPapelera(alfa))
    expect(fichas.map((f) => f.nombres)).toEqual([
      [`${VERSION}/nivel.umap`],
      [`${VERSION}/juego.exe`, `${VERSION}/nivel.umap`],
    ])
  })

  it('el frente lo pasa al pedir el turno', async () => {
    const c = await encargar('armas', { cambia: [VERSION] })
    await vuelta(c, { arma: [VERSION] })
    expect(await guardados()).toEqual([])
  })

  it('el chat pasa a `arma` algo que se entregaba, sin repetir la lista', async () => {
    await encargar('armas', { entrega: [{ de: VERSION }, { de: 'pesados/otra' }], hoja: HOJA })
    const r = await encargos.paraIa(alfa, 'encargo', { accion: 'cambiar', id: 'E-1', arma: [VERSION] })
    expect(r.ok).toBe(true)
    expect(await encargoDe('E-1')).toMatchObject({
      entrega: [{ de: 'pesados/otra', a: 'pesados/otra' }],
      arma: [VERSION],
    })
  })

  it('lo que pisa una entrega pesada también se dice, y que lo de la copia sigue en `entrega`', async () => {
    const c = await encargar('armas', { entrega: [{ de: VERSION }], hoja: HOJA })
    expect(dejado).not.toContain('Pesa mucho')
    await encargos.paraIa(c, 'turno', { accion: 'cancelar' })
    await escribir(c, `${VERSION}/juego.exe`, 'nueva')
    expect(await vuelta(c)).toMatch(/`pesados\/version` \(300 bytes\)[\s\S]*sigue en `entrega`/)
  })

  it('si la recibe después de esperar, va en el aviso; si fue para una orden, al soltarla', async () => {
    const c = await encargar('armas', { cambia: [VERSION] })
    const chat = await turno(alfa, 'pedir')
    expect(chat.texto).toContain('Tienes la carpeta')
    expect((await turno(c, 'pedir')).texto).toContain('Todavía no')
    ocupadas.delete(c)
    mandados.length = 0
    await turno(alfa, 'soltar')
    await vi.waitFor(() => expect(mandados.join()).toContain('`pesados/version` (300 bytes)'), {
      timeout: 20_000,
      interval: 50,
    })
    await turno(c, 'soltar')
    await escribir(alfa, 'pesados/dos/x.exe', 'y'.repeat(200))
    await encargos.paraIa(alfa, 'encargo', { accion: 'cambiar', id: 'E-1', cambia: ['pesados/dos'] })
    await encargos.paraIa(c, 'correr', { orden: 'probar', con: 'pruebas', carpeta: true })
    expect((await encargos.paraIa(c, 'correr', { cerrar: true })).texto).toContain(
      '`pesados/dos` (200 bytes)',
    )
  })

  it('si la frena la papelera, le dice qué puede pasar a `arma`, y al pedirla así la recibe', async () => {
    await escribir(alfa, `${VERSION}/enorme.exe`, 'z'.repeat(5000))
    const c = await encargar('armas', { cambia: [VERSION] })
    const r = await turno(c, 'pedir')
    expect(r.texto).toContain('Todavía no')
    expect(r.texto).toContain('nómbrala en `arma`')
    expect(await vuelta(c, { arma: [VERSION] })).not.toContain('Pesa mucho')
  })

  it('cien pedidos de Ahora a la vez son dos lecturas, y no esperan una medida que tarda (T-455)', async () => {
    let medidas = 0
    const papelera = await import('../src/main/infra/papelera')
    const espia = vi.spyOn(papelera, 'lasBorradas').mockImplementation(async () => {
      medidas++
      return []
    })
    const lenta = vi.spyOn(papelera, 'quienOcupaMas').mockImplementation(() => new Promise(() => {}))
    try {
      const desde = Date.now()
      const r = await Promise.all(Array.from({ length: 100 }, () => encargos.verAhora(alfa)))
      expect(r.every((x) => x !== null && x.ocupaMas === undefined)).toBe(true)
      expect(medidas).toBe(2)
      expect(Date.now() - desde).toBeLessThan(20_000)
    } finally {
      espia.mockRestore()
      lenta.mockRestore()
    }
  }, 30_000)

  it('cerca del tope, Ahora dice qué encargo ocupa más; lejos, nada', async () => {
    const c = await encargar('armas', { cambia: [VERSION] })
    await vuelta(c)
    expect((await encargos.verAhora(alfa))?.ocupaMas).toBeUndefined()
    await escribir(alfa, `${VERSION}/otro.exe`, 'z'.repeat(3100))
    await vuelta(c)
    const o = (await encargos.verAhora(alfa))?.ocupaMas
    expect(o?.titulo).toBe('El que más ocupa: «Lo de armas» (E-1)')
    // 300 que comparten las dos copias y 3100 de la segunda.
    expect(o?.detalle).toMatch(/^3,3 KB en 2 copias\. .*3,3 KB de los 3,9 KB/)
  })
})
