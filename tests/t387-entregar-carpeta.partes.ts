// T-387 (En paralelo): entregar una carpeta suma y cambia, no la reemplaza ni manda a la papelera lo que la copia no tiene;
// se borra solo lo que se nombra; algo se puede armar en el proyecto; y un pedido en espera se corrige o se cancela.
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, vi } from 'vitest'
import { Encargos } from '../src/main/app/encargos'
import { Paralelo } from '../src/main/app/paralelo'
import {
  type Borrador,
  cancelarPedido,
  type DatosEncargos,
  dejar,
  type Encargo,
  empezo,
  leerEncargos,
  loQueCambia,
  pedir,
  SIN_ENCARGOS,
  sePisan,
} from '../src/main/core/encargos'
import { mensajeDeEncargo } from '../src/main/core/encargos-textos'
import { enPapelera } from '../src/main/infra/papelera'
import { alCerrar } from './ayuda-cierre'
import { it } from './preparar/partes'
import { repoModelo } from './preparar/repo-modelo'

const git = (en: string, ...args: string[]) =>
  execFileSync('git', args, { cwd: en, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()

describe('las reglas, sin disco', () => {
  const borrador = (mas: Partial<Borrador> = {}): Borrador => ({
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

  it('un encargo que solo arma algo en el proyecto se puede dejar, y se guarda', () => {
    const r = dejar(SIN_ENCARGOS, borrador({ arma: ['Version\\'] }), 1)
    if (!r.ok) throw new Error(r.falta.join())
    const e = leerEncargos(JSON.stringify(r.datos))?.encargos[0] as Encargo
    expect(e.arma).toEqual(['Version'])
    expect(loQueCambia(e)).toEqual(['Version'])
    expect(mensajeDeEncargo(e, { proyecto: 'C:/Alfa' })).toMatch(/Se arma en el proyecto[^\n]*`Version`/)
    // Dos que arman lo mismo no van a la vez.
    expect(sePisan(e, borrador({ cambia: ['version/datos'] }))).toEqual(['version/datos'])
  })

  it('lo mismo no puede entregarse y armarse', () => {
    const r = dejar(
      SIN_ENCARGOS,
      borrador({ arma: ['Version'], entrega: [{ de: 'v', a: 'version' }], hoja: 'h.md' }),
      1,
    )
    expect(r.ok).toBe(false)
  })

  it('cancelar un pedido lo saca de la fila; a mitad de dar la carpeta, no', () => {
    const q = { proyecto: 'C:/Alfa', encargo: 'E-1' }
    const a = dejar(SIN_ENCARGOS, borrador({ cambia: ['x'] }), 1)
    if (!a.ok) throw new Error()
    const trabaja = empezo(a.datos, 'E-1', { copia: 'C:/copia' }, 2)
    expect(cancelarPedido(trabaja, q, 3).ok).toBe(false)
    const b = pedir(trabaja, q, ['carpeta'], 3)
    if (!b.ok) throw new Error()
    const c = cancelarPedido(b.datos, q, 4)
    expect(c.ok && c.datos.encargos[0]?.pide).toBeUndefined()
    const dando: DatosEncargos = {
      ...b.datos,
      turnos: [{ que: 'carpeta', ...q, desde: 3, paso: 'dando' }],
    }
    expect(cancelarPedido(dando, q, 4).ok).toBe(false)
  })
})

describe('con repositorios y copias de verdad', { timeout: 90_000 }, () => {
  const HOJA = 'docs/modulos/armas/hoja.md'
  let raiz: string
  let alfa: string
  let datos: string
  let ocupadas: Set<string>
  let lanzadas: string[]
  let paralelo: Paralelo
  let encargos: Encargos

  const escribir = async (en: string, ruta: string, texto: string) => {
    await mkdir(dirname(join(en, ruta)), { recursive: true })
    await writeFile(join(en, ruta), texto)
  }
  const leer = (en: string, ruta: string) => readFile(join(en, ruta), 'utf8')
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
      mandar: async (carpeta) => {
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
  async function encargar(frente: string, mas: Record<string, unknown>): Promise<string> {
    const r = await encargos.paraIa(alfa, 'encargo', {
      frente,
      titulo: `Lo de ${frente}`,
      lograr: 'Que ande',
      comprobar: 'Abrirlo',
      ...mas,
    })
    expect(r.texto).toMatch(/Quedó E-\d/)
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
  const ENTREGA = { entrega: [{ de: 'pesados/juego' }], hoja: HOJA }

  const alfaDeMuestra = repoModelo(async (en) => {
    for (const f of ['armas', 'mapa']) await escribir(en, `docs/modulos/${f}/estado.md`, `# ${f}\n`)
    await escribir(en, '.gitignore', 'pesados/\n')
    git(en, 'init', '-b', 'dev')
    git(en, 'config', 'user.email', 'prueba@ejemplo.com')
    git(en, 'config', 'user.name', 'Prueba')
    git(en, 'config', 'core.autocrlf', 'false')
    git(en, 'add', '-A')
    git(en, 'commit', '-m', 'primero')
    for (const n of ['a', 'b', 'c']) await escribir(en, `pesados/juego/${n}.bin`, `${n} del proyecto`)
  })

  beforeEach(async () => {
    raiz = await mkdtemp(join(tmpdir(), 'iridium-t387-'))
    alfa = join(raiz, 'Alfa')
    datos = join(raiz, 'datos')
    ocupadas = new Set()
    lanzadas = []
    await mkdir(datos, { recursive: true })
    await alfaDeMuestra(alfa)
    await abrir()
  })
  afterEach(async () => {
    encargos.cerrando()
    await vi.waitFor(() => rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }), {
      timeout: 15_000,
      interval: 300,
    })
  })

  it('la carpeta con un solo archivo en la copia conserva los demás, y la papelera guarda solo lo pisado', async () => {
    const c = await encargar('armas', ENTREGA)
    await escribir(c, 'pesados/juego/a.bin', 'nueva')
    await escribir(c, 'pesados/juego/d.bin', 'suma')
    expect((await turno(c, 'pedir')).texto).toContain('Tienes la carpeta')
    expect(await leer(alfa, 'pesados/juego/a.bin')).toBe('nueva')
    expect(await leer(alfa, 'pesados/juego/d.bin')).toBe('suma')
    expect(await leer(alfa, 'pesados/juego/b.bin')).toBe('b del proyecto')
    expect(await leer(alfa, 'pesados/juego/c.bin')).toBe('c del proyecto')
    expect(await guardados()).toEqual(['pesados/juego/a.bin'])
  })

  it('una carpeta más grande que la papelera se entrega igual si lo pisado entra', async () => {
    encargos.cerrando()
    await abrir(100)
    await escribir(alfa, 'pesados/juego/enorme.bin', 'x'.repeat(5000))
    const c = await encargar('armas', ENTREGA)
    await escribir(c, 'pesados/juego/a.bin', 'nueva')
    expect((await turno(c, 'pedir')).texto).toContain('Tienes la carpeta')
    expect((await leer(alfa, 'pesados/juego/enorme.bin')).length).toBe(5000)
  })

  it('lo que nombra en `cambia` se sigue guardando entero antes', async () => {
    const c = await encargar('armas', { cambia: ['pesados/juego'] })
    expect((await turno(c, 'pedir')).texto).toContain('Tienes la carpeta')
    expect(await guardados()).toEqual(['a', 'b', 'c'].map((n) => `pesados/juego/${n}.bin`))
  })

  it('uno cambiado de los dos lados frena y avisa, y no se lleva ninguno', async () => {
    const c = await encargar('armas', ENTREGA)
    await escribir(c, 'pesados/juego/a.bin', 'nueva')
    await escribir(c, 'pesados/juego/d.bin', 'suma')
    await escribir(alfa, 'pesados/juego/a.bin', 'de otro')
    const r = await turno(c, 'pedir')
    expect(r.ok).toBe(false)
    expect(r.texto).toMatch(/cambió por otro lado[^.]*pesados\/juego\/a\.bin/)
    expect(await leer(alfa, 'pesados/juego/a.bin')).toBe('de otro')
    expect(existsSync(join(alfa, 'pesados/juego/d.bin'))).toBe(false)
    expect((await datosDe()).turnos).toEqual([])
  })

  it('uno que otro borró y el frente cambió no reaparece sin avisar; ya mirado, se lleva', async () => {
    const c = await encargar('armas', ENTREGA)
    await escribir(c, 'pesados/juego/a.bin', 'nueva')
    await rm(join(alfa, 'pesados/juego/a.bin'))
    const vistos = ['pesados/juego/a.bin']
    expect((await turno(c, 'pedir')).texto).toMatch(/se borró[^.]*pesados\/juego\/a\.bin/)
    expect(existsSync(join(alfa, 'pesados/juego/a.bin'))).toBe(false)
    // Volvió a aparecer después de decírselo: eso no lo miró.
    await escribir(alfa, 'pesados/juego/a.bin', 'de otro')
    expect((await turno(c, 'pedir', { vistos })).texto).toContain('Volvió a cambiar')
    await rm(join(alfa, 'pesados/juego/a.bin'))
    expect((await turno(c, 'pedir')).ok).toBe(false)
    expect((await turno(c, 'pedir', { vistos })).texto).toContain('Tienes la carpeta')
    expect(await leer(alfa, 'pesados/juego/a.bin')).toBe('nueva')
  })

  it('lo que se arma dentro de algo que el encargo trae tampoco vuelve a la copia, y se dice', async () => {
    const c = await encargar('armas', { trae: ['pesados/juego'], arma: ['pesados/juego/pak'] })
    expect(existsSync(join(c, 'pesados/juego/b.bin'))).toBe(true)
    expect((await turno(c, 'pedir')).texto).toContain('Tienes la carpeta')
    await escribir(alfa, 'pesados/juego/pak/juego.pak', 'armada')
    const r = await turno(c, 'soltar')
    expect(r.texto).toMatch(/queda solo ahí[^.]*pesados\/juego\/pak/)
    expect(existsSync(join(c, 'pesados/juego/pak'))).toBe(false)
  })

  it('si trae una parte de lo que se arma, la recibe al empezar y lo armado no vuelve', async () => {
    const c = await encargar('armas', { trae: ['pesados/juego/a.bin'], arma: ['pesados/juego'] })
    expect(await leer(c, 'pesados/juego/a.bin')).toBe('a del proyecto')
    await turno(c, 'pedir')
    await escribir(alfa, 'pesados/juego/a.bin', 'armada')
    expect((await turno(c, 'soltar')).texto).toContain('queda solo ahí')
    expect(await leer(c, 'pesados/juego/a.bin')).toBe('a del proyecto')
  })

  it('una carpeta nombrada en `borra` se rechaza y no queda anotada', async () => {
    const c = await encargar('armas', ENTREGA)
    await escribir(c, 'pesados/juego/a.bin', 'nueva')
    await escribir(alfa, 'pesados/juego/sub/x.bin', 'x')
    expect((await turno(c, 'pedir', { borra: ['pesados/juego/sub'] })).texto).toContain('Es una carpeta')
    expect((await encargoDe('E-1')).borra).toBeUndefined()
    expect((await turno(c, 'pedir')).texto).toContain('Tienes la carpeta')
    expect(existsSync(join(alfa, 'pesados/juego/sub/x.bin'))).toBe(true)
  })

  it('se borra solo lo que nombra, con lo borrado en la papelera', async () => {
    const c = await encargar('armas', { ...ENTREGA, trae: ['pesados/juego'] })
    await rm(join(c, 'pesados/juego/c.bin'))
    // Todavía en la copia, una carpeta, o de afuera: no, y dice por qué.
    const enCopia = await turno(c, 'pedir', { borra: ['pesados/juego/b.bin'] })
    expect(enCopia.texto).toContain('sigue en tu copia')
    const fuera = await turno(c, 'pedir', { borra: ['docs/modulos/armas/estado.md'] })
    expect(fuera.texto).toContain('No está dentro de una carpeta que entregas')
    expect(existsSync(join(alfa, 'pesados/juego/b.bin'))).toBe(true)
    await rm(join(c, 'pesados/juego/b.bin'))
    expect((await turno(c, 'pedir')).texto).toContain('Tienes la carpeta')
    // La c también falta en la copia, y nadie la nombró.
    expect(existsSync(join(alfa, 'pesados/juego/b.bin'))).toBe(false)
    expect(await leer(alfa, 'pesados/juego/c.bin')).toBe('c del proyecto')
    expect(await guardados()).toEqual(['pesados/juego/b.bin'])
    expect((await encargoDe('E-1')).borra).toBeUndefined()

    // Si alguien lo vuelve a poner, la próxima entrega no lo borra.
    expect((await turno(c, 'soltar')).ok).toBe(true)
    await escribir(alfa, 'pesados/juego/b.bin', 'otra vez')
    expect((await turno(c, 'pedir')).texto).toContain('Tienes la carpeta')
    expect(await leer(alfa, 'pesados/juego/b.bin')).toBe('otra vez')
  })

  it('uno que nombró para borrar y cambió por otro lado no se borra: avisa', async () => {
    const c = await encargar('armas', ENTREGA)
    await escribir(c, 'pesados/juego/d.bin', 'suma')
    await escribir(alfa, 'pesados/juego/b.bin', 'de otro')
    const r = await turno(c, 'pedir', { borra: ['pesados/juego/b.bin'] })
    expect(r.texto).toMatch(/cambió por otro lado[^.]*pesados\/juego\/b\.bin/)
    expect(await leer(alfa, 'pesados/juego/b.bin')).toBe('de otro')
    // Se arrepiente: no se borra, y entra.
    const otra = await turno(c, 'pedir', { seQuedan: ['pesados/juego/b.bin'] })
    expect(otra.texto).toContain('Tienes la carpeta')
    expect(await leer(alfa, 'pesados/juego/b.bin')).toBe('de otro')
  })

  it('lo que se arma en el proyecto no frena la carpeta, no va a la papelera ni vuelve a la copia', async () => {
    const c = await encargar('armas', { ...ENTREGA, arma: ['pesados/juego/version'], cambia: ['pesados'] })
    await escribir(alfa, 'pesados/juego/version/vieja.exe', 'vieja')
    await escribir(c, 'pesados/juego/a.bin', 'nueva')
    // Una prueba suya en ese lugar tampoco se lleva.
    await escribir(c, 'pesados/juego/version/prueba.exe', 'de paso')
    expect((await turno(c, 'pedir')).texto).toContain('Tienes la carpeta')
    expect(existsSync(join(alfa, 'pesados/juego/version/prueba.exe'))).toBe(false)
    expect((await guardados()).filter((r) => r.includes('version'))).toEqual([])
    await escribir(alfa, 'pesados/juego/version/juego.exe', 'armada')
    expect((await turno(c, 'soltar')).ok).toBe(true)
    expect(existsSync(join(c, 'pesados/juego/version/juego.exe'))).toBe(false)
    expect((await encargos.paraIa(c, 'encargo_cerrar', alCerrar('listo'))).ok).toBe(true)
  })

  it('si el encargo decía entregar lo que se arma en el proyecto, el frente lo corrige al pedir', async () => {
    const c = await encargar('armas', { entrega: [{ de: 'pesados/version' }], hoja: HOJA })
    const falta = await turno(c, 'pedir')
    expect(falta.ok).toBe(false)
    expect(falta.texto).toContain('pesados/version')
    expect((await turno(c, 'pedir', { arma: ['pesados/version'] })).texto).toContain('Tienes la carpeta')
    expect(await encargoDe('E-1')).toMatchObject({ entrega: [], arma: ['pesados/version'] })
  })

  it('lo que ya no va se saca con `seQuedan`; algo de adentro de una carpeta entregada, no a ciegas', async () => {
    const c = await encargar('armas', ENTREGA)
    await escribir(c, 'pesados/juego/a.bin', 'nueva')
    await escribir(c, 'pesados/juego/prueba.bin', 'de paso')
    const adentro = await turno(c, 'pedir', { seQuedan: ['pesados/juego/prueba.bin'] })
    expect(adentro.ok).toBe(false)
    expect(adentro.texto).toContain('que se entrega entera')
    const r = await turno(c, 'pedir', {
      seQuedan: ['pesados/juego'],
      entrega: ['pesados/juego/a.bin'],
      hoja: HOJA,
    })
    expect(r.texto).toContain('Tienes la carpeta')
    expect(await leer(alfa, 'pesados/juego/a.bin')).toBe('nueva')
    expect(existsSync(join(alfa, 'pesados/juego/prueba.bin'))).toBe(false)
  })

  it('un pedido en espera se corrige sin perder el lugar, y se cancela sin dejar turno tomado', async () => {
    const c1 = await encargar('armas', ENTREGA)
    await escribir(c1, 'pesados/juego/a.bin', 'nueva')
    const c2 = await encargar('mapa', { cambia: ['src/mapa'] })
    expect((await turno(c2, 'pedir')).texto).toContain('Tienes la carpeta')
    expect((await turno(c1, 'pedir')).texto).toContain('Todavía no')
    const desde = (await encargoDe('E-1')).pide?.desde
    await escribir(c1, 'pesados/otro.bin', 'otro')
    expect((await turno(c1, 'pedir', { entrega: ['pesados/otro.bin'] })).texto).toContain('Todavía no')
    expect(await encargoDe('E-1')).toMatchObject({
      pide: { desde },
      entrega: [{}, { de: 'pesados/otro.bin' }],
    })

    const r = await turno(c1, 'cancelar')
    expect(r.ok).toBe(true)
    expect((await encargoDe('E-1')).pide).toBeUndefined()
    // El otro la suelta: no se le da a nadie, ni se lleva nada.
    expect((await turno(c2, 'soltar')).ok).toBe(true)
    await encargos.mirar()
    await encargos.mirar()
    expect((await datosDe()).turnos).toEqual([])
    expect(await leer(alfa, 'pesados/juego/a.bin')).toBe('a del proyecto')
    expect((await turno(c1, 'cancelar')).texto).toContain('No tienes ningún pedido')
    // Y la puede volver a pedir; ya recibida, cancelar dice que la suelte.
    expect((await turno(c1, 'pedir')).texto).toContain('Tienes la carpeta')
    expect((await turno(c1, 'cancelar')).texto).toContain('suéltala')
  })

  it('una orden que esperaba la carpeta se cancela y no se corre', async () => {
    const c1 = await encargar('armas', { cambia: ['src/armas'] })
    const c2 = await encargar('mapa', { cambia: ['src/mapa'] })
    await turno(c2, 'pedir')
    const r = await encargos.paraIa(c1, 'correr', { orden: 'probar.bat', con: 'pruebas', carpeta: true })
    expect(r.texto).toContain('Todavía no')
    expect((await turno(c1, 'cancelar')).texto).toContain('probar.bat')
    await turno(c2, 'soltar')
    await encargos.mirar()
    await encargos.mirar()
    expect(lanzadas).toEqual([])
    expect((await datosDe()).turnos).toEqual([])
  })

  it('cancelar mientras se le está dando espera, y no queda un turno que nadie sabe que tiene', async () => {
    const c = await encargar('armas', { cambia: ['src/armas'] })
    await guardar(c, 'src/armas/a.txt', 'a\n')
    let seguir = () => {}
    const frenada = new Promise<void>((r) => {
      seguir = r
    })
    const juntar = paralelo.juntarDeEncargo.bind(paralelo)
    const empieza = new Promise<void>((r) => {
      paralelo.juntarDeEncargo = async (x) => {
        r()
        await frenada
        return juntar(x)
      }
    })
    const da = turno(c, 'pedir')
    await empieza
    const cancela = turno(c, 'cancelar')
    seguir()
    expect((await da).texto).toContain('Tienes la carpeta')
    const r = await cancela
    expect(r.ok).toBe(false)
    expect(r.texto).toContain('suéltala')
  })
})
