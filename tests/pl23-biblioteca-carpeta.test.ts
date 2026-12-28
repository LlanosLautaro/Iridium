// La biblioteca en su carpeta (frente Biblioteca, PL-I23, T-372; `definicion-biblioteca-aparte.md`, D-429, D-430): la
// comparación de tres con su tabla entera, y el único que escribe: crear con la semilla, poner al día sin pisar, lo
// editado a mano, las versiones, dos escrituras a la vez y un corte en cualquier punto.
import { execFile } from 'node:child_process'
import { cp, mkdir, mkdtemp, readdir, readFile, rename, rm, stat, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { promisify } from 'node:util'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  baseDespues,
  compararDeTres,
  type Huellas,
  huellaDe,
  leerCambios,
  rutaDeBiblioteca,
} from '../src/main/core/biblioteca-cambios'
import { CarpetaBiblioteca, leerPublicada } from '../src/main/infra/biblioteca'

// Desde dónde llega cada archivo a su lugar: para ver que nada se escribe al lado de las entradas.
const { movidos } = vi.hoisted(() => ({ movidos: [] as [string, string][] }))
vi.mock('../src/main/infra/fs-sin-asar', async (original) => {
  const real = await original<typeof import('../src/main/infra/fs-sin-asar')>()
  return {
    ...real,
    renombrar: (de: string, a: string, n?: number) => {
      movidos.push([de, a])
      return real.renombrar(de, a, n)
    },
  }
})

describe('la huella y las rutas', () => {
  it('los finales de línea y la marca BOM no cambian la huella; una letra, sí', () => {
    expect(huellaDe('\uFEFFuno\r\ndos\r\n')).toBe(huellaDe('uno\ndos\n'))
    expect(huellaDe('uno\ndos')).not.toBe(huellaDe('uno\ndos\n'))
  })
  it('solo entradas de un área y archivos de una entrada; nada fuera, ni nombres que Windows no acepta', () => {
    for (const r of ['juegos/mapas.md', 'diseno/estilos/papel.css', 'juegos/sonidos/medir.py'])
      expect(rutaDeBiblioteca(r), r).toBe(true)
    for (const r of [
      '../fuera.md',
      'juegos/../../x.md',
      'varios/x.md',
      'x.md',
      'juegos/x.exe',
      'juegos/x.py',
      'juegos/a/b/c.css',
      'juegos\\x.md',
      'C:/x.md',
      'juegos/con.md',
      '.iridium/base.json',
      'juegos/mapas.md\n',
    ])
      expect(rutaDeBiblioteca(r), r).toBe(false)
  })
})

// Definición › Cómo se pone al día sin pisar lo tuyo, fila por fila, y las que la tabla da por sabidas.
describe('la comparación de tres', () => {
  const R = 'juegos/a.md'
  const de = (h: string | null): Huellas => (h ? { [R]: h } : {})
  const tabla: [string, string | null, string | null, string | null, string, string | null][] = [
    // caso, la tuya, la base, la nueva, qué pasa, la base después
    ['igual a la base y la nueva cambió: entra', 'v1', 'v1', 'v2', 'entra', 'v2'],
    ['la cambiaste y la nueva es la base: queda la tuya', 'mia', 'v1', 'v1', 'queda', 'v1'],
    ['la cambiaste y cambió: queda la tuya y la nueva espera', 'mia', 'v1', 'v2', 'espera', 'v1'],
    ['la cambiaste y dice lo mismo que la nueva: pasa a ser la base', 'v2', 'v1', 'v2', 'misma', 'v2'],
    ['la sumaste tú y no está: queda la tuya', 'mia', null, null, 'queda', null],
    ['la sumaste tú y trae otra con la misma ruta: espera', 'mia', null, 'v1', 'espera', null],
    ['la borraste y sigue igual: sigue borrada', null, 'v1', 'v1', 'queda', 'v1'],
    ['la borraste y cambió: sigue borrada', null, 'v1', 'v2', 'queda', 'v1'],
    ['igual a la base y ya no está: se saca', 'v1', 'v1', null, 'sale', null],
    ['la cambiaste y ya no está: queda la tuya', 'mia', 'v1', null, 'queda', 'v1'],
    ['no la tenías: entra', null, null, 'v1', 'entra', 'v1'],
    ['las tres iguales: nada', 'v1', 'v1', 'v1', 'misma', 'v1'],
    ['la borraste y ya no está: nada', null, 'v1', null, 'queda', 'v1'],
  ]
  for (const [caso, tuya, base, nueva, que, despues] of tabla)
    it(caso, () => {
      const filas = compararDeTres(de(tuya), de(base), de(nueva))
      expect(filas.map((f) => [f.entrada, f.que])).toEqual([[R, que]])
      expect(baseDespues(de(base), filas)).toEqual(de(despues))
    })

  it('una entrada y sus archivos son una sola unidad: tocar un estilo es tocar la entrada', () => {
    const base = { 'diseno/e.md': '1', 'diseno/e/a.css': '1' }
    const tuya = { 'diseno/e.md': '1', 'diseno/e/a.css': 'mia' }
    const nueva = { 'diseno/e.md': '2', 'diseno/e/a.css': '1', 'diseno/e/b.css': '1' }
    expect(compararDeTres(tuya, base, nueva).map((f) => [f.entrada, f.que])).toEqual([
      ['diseno/e.md', 'espera'],
    ])
    expect(compararDeTres(base, base, nueva)[0]).toMatchObject({ que: 'entra', nueva })
  })
  it('una nueva que solo cambia en las mayúsculas no cae encima de la tuya: espera', () => {
    const filas = compararDeTres({ 'juegos/Mapas.md': 'mia' }, {}, { 'juegos/mapas.md': '1' })
    expect(filas.map((f) => [f.entrada, f.que])).toEqual([
      ['juegos/Mapas.md', 'queda'],
      ['juegos/mapas.md', 'espera'],
    ])
  })
  it('un renglón cortado del registro se saltea', () => {
    const c = { id: '1', fecha: 'f', entrada: R, de: 'ia', antes: null, despues: de('1') }
    expect(leerCambios(`${JSON.stringify(c)}\n{"id":"2","fe`)).toEqual([c])
  })
})

let base: string
let semilla: string
let carpeta: string
let registro: string[]

const UNA = {
  'juegos/mapas.md': '# Mapas\n\nUno.\n',
  'juegos/mundos.md': '# Mundos\n\nUno.\n',
  'juegos/sonidos.md': '# Sonidos\n\n`juegos/sonidos/medir.py`\n',
  'juegos/sonidos/medir.py': 'print(1)\n',
  'diseno/estilos.md': '# Estilos\n\nUno.\n',
  'diseno/estilos/papel.css': ':root { --a: 1; }\n',
}

async function sembrar(archivos: Record<string, string>, publicada: string) {
  await rm(semilla, { recursive: true, force: true })
  for (const [ruta, texto] of Object.entries(archivos)) {
    await mkdir(dirname(join(semilla, ruta)), { recursive: true })
    await writeFile(join(semilla, ruta), texto)
  }
  const huellas = Object.fromEntries(Object.entries(archivos).map(([r, t]) => [r, huellaDe(t)]))
  await writeFile(
    join(semilla, 'biblioteca.json'),
    JSON.stringify({ formato: 1, publicada, archivos: huellas }),
  )
}

const DIA1 = '2026-12-27T10:00:00.000Z'
const DIA2 = '2026-12-28T10:00:00.000Z'
const DIA3 = '2026-12-29T10:00:00.000Z'
const nuevo = () => new CarpetaBiblioteca({ semilla, registrar: (t) => registro.push(t) })
const leer = (ruta: string) => readFile(join(carpeta, ruta), 'utf8')
const poner = (ruta: string, texto: string) => writeFile(join(carpeta, ruta), texto)
const hay = (ruta: string) =>
  stat(join(carpeta, ruta)).then(
    () => true,
    () => false,
  )

/** Todo lo que hay en una carpeta, con su texto y su fecha. */
async function foto(raiz: string, conFecha = false): Promise<Record<string, string>> {
  const r: Record<string, string> = {}
  for (const e of await readdir(raiz, { withFileTypes: true, recursive: true })) {
    if (!e.isFile()) continue
    const ruta = join(e.parentPath, e.name)
    const texto = await readFile(ruta, 'utf8')
    r[ruta.slice(raiz.length + 1).replaceAll('\\', '/')] = conFecha
      ? `${(await stat(ruta)).mtimeMs} ${texto}`
      : texto
  }
  return r
}
const entradasDe = async () =>
  Object.fromEntries(Object.entries(await foto(carpeta)).filter(([r]) => !r.startsWith('.iridium/')))

beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-pl23-'))
  semilla = join(base, 'semilla')
  carpeta = join(base, 'Iridium', 'Biblioteca')
  registro = []
  await sembrar(UNA, DIA1)
})
afterEach(() => rm(base, { recursive: true, force: true, maxRetries: 5 }))

describe('crear la carpeta', () => {
  it('sin carpeta, aparece con todo lo de la semilla, su base y una versión de cada archivo', async () => {
    await nuevo().abrir(carpeta)
    expect(await entradasDe()).toEqual(UNA)
    expect(JSON.parse(await leer('.iridium/base.json'))).toMatchObject({ formato: 1, publicada: DIA1 })
    const cambios = await nuevo().cambios(carpeta)
    expect(cambios.map((c) => [c.entrada, c.de])).toEqual([
      ['diseno/estilos.md', 'publicada'],
      ['juegos/mapas.md', 'publicada'],
      ['juegos/mundos.md', 'publicada'],
      ['juegos/sonidos.md', 'publicada'],
    ])
    expect(await readdir(dirname(carpeta))).toEqual(['Biblioteca'])
  })
  it('abrirla otra vez no cambia ni un archivo', async () => {
    await nuevo().abrir(carpeta)
    const antes = await foto(carpeta, true)
    await nuevo().abrir(carpeta)
    expect(await foto(carpeta, true)).toEqual(antes)
  })
  it('si ya existía, lo que tenía no se pisa, y lo que falta llega', async () => {
    await mkdir(join(carpeta, 'juegos'), { recursive: true })
    await poner('juegos/mapas.md', '# Los míos\n')
    await poner('notas.txt', 'mías')
    await nuevo().abrir(carpeta)
    expect(await entradasDe()).toEqual({ ...UNA, 'juegos/mapas.md': '# Los míos\n', 'notas.txt': 'mías' })
    expect(await leer('.iridium/nuevas/juegos/mapas.md')).toBe(UNA['juegos/mapas.md'])
  })
  it('una semilla a medias, cambiada o que falta no crea ni toca nada', async () => {
    await rm(join(semilla, 'juegos/mundos.md'))
    await nuevo().abrir(carpeta)
    expect(await hay('.')).toBe(false)
    await sembrar(UNA, DIA1)
    await nuevo().abrir(carpeta)
    const antes = await foto(carpeta, true)
    await sembrar(UNA, DIA2)
    await writeFile(join(semilla, 'juegos/mundos.md'), 'otra cosa')
    await nuevo().abrir(carpeta)
    await rm(semilla, { recursive: true })
    await nuevo().abrir(carpeta)
    expect(await foto(carpeta, true)).toEqual(antes)
    expect(registro.filter((t) => t.includes('no se usa la que trae la app'))).toHaveLength(3)
  })
})

describe('una semilla más nueva', () => {
  const DOS = {
    ...UNA,
    'juegos/mapas.md': '# Mapas\n\nDos.\n',
    'juegos/mundos.md': '# Mundos\n\nDos.\n',
    'diseno/estilos/papel.css': ':root { --a: 2; }\n',
    'juegos/nueva.md': '# Nueva\n',
  }
  it('entra lo que no tocaste, con su versión anterior guardada; lo tuyo queda y lo borrado no vuelve', async () => {
    const b = nuevo()
    await b.abrir(carpeta)
    await poner('juegos/mapas.md', '# Mapas, a mi manera\n')
    await rm(join(carpeta, 'juegos/sonidos.md'))
    await rm(join(carpeta, 'juegos/sonidos'), { recursive: true })
    await sembrar({ ...DOS, 'juegos/sonidos/medir.py': 'print(2)\n' }, DIA2)
    await nuevo().abrir(carpeta)
    expect(await entradasDe()).toEqual({
      'juegos/mapas.md': '# Mapas, a mi manera\n',
      'juegos/mundos.md': DOS['juegos/mundos.md'],
      'juegos/nueva.md': DOS['juegos/nueva.md'],
      'diseno/estilos.md': UNA['diseno/estilos.md'],
      'diseno/estilos/papel.css': DOS['diseno/estilos/papel.css'],
    })
    // La que espera, aparte; y solo esa.
    expect(await foto(join(carpeta, '.iridium', 'nuevas'))).toEqual({
      'juegos/mapas.md': DOS['juegos/mapas.md'],
    })
    // Lo anterior de la que entró se recupera.
    const [ultima, primera] = await b.versiones(carpeta, 'juegos/mundos.md')
    expect([ultima?.de, primera?.de]).toEqual(['publicada', 'publicada'])
    expect(await b.volver(carpeta, primera?.id ?? '', 'despues')).toMatchObject({ tipo: 'ok' })
    expect(await leer('juegos/mundos.md')).toBe(UNA['juegos/mundos.md'])
    // Abrir de nuevo no la vuelve a poner al día: esa es la que elegiste.
    await nuevo().abrir(carpeta)
    expect(await leer('juegos/mundos.md')).toBe(UNA['juegos/mundos.md'])
    expect(await hay('juegos/sonidos.md')).toBe(false)
  })
  it('una que ya no trae se saca, con sus archivos y su carpeta, y se puede recuperar', async () => {
    await nuevo().abrir(carpeta)
    const { 'juegos/sonidos.md': _a, 'juegos/sonidos/medir.py': _b, ...sin } = UNA
    await sembrar(sin, DIA2)
    const b = nuevo()
    await b.abrir(carpeta)
    expect(await entradasDe()).toEqual(sin)
    expect(await hay('juegos/sonidos')).toBe(false)
    const [borrada] = await b.versiones(carpeta, 'juegos/sonidos.md')
    expect(borrada?.archivos).toBeNull()
    await b.volver(carpeta, borrada?.id ?? '', 'antes')
    expect(await entradasDe()).toEqual(UNA)
  })
  it('la que esperaba se va cuando la tuya ya dice lo mismo, y cambia si llega otra', async () => {
    await nuevo().abrir(carpeta)
    await poner('juegos/mapas.md', 'mía')
    await sembrar(DOS, DIA2)
    await nuevo().abrir(carpeta)
    await sembrar({ ...DOS, 'juegos/mapas.md': 'Tres.\n' }, DIA3)
    await nuevo().abrir(carpeta)
    expect(await leer('.iridium/nuevas/juegos/mapas.md')).toBe('Tres.\n')
    await poner('juegos/mapas.md', 'Tres.\r\n')
    await nuevo().abrir(carpeta)
    expect(await hay('.iridium/nuevas/juegos/mapas.md')).toBe(false)
    expect(await leer('juegos/mapas.md')).toBe('Tres.\r\n')
  })
  it('una app de antes no trae de vuelta lo viejo, y un formato más nuevo no se toca', async () => {
    await sembrar(DOS, DIA2)
    await nuevo().abrir(carpeta)
    await sembrar(UNA, DIA1)
    await nuevo().abrir(carpeta)
    expect(await entradasDe()).toEqual(DOS)
    await sembrar(UNA, DIA3)
    const ficha = JSON.parse(await readFile(join(semilla, 'biblioteca.json'), 'utf8'))
    await writeFile(join(semilla, 'biblioteca.json'), JSON.stringify({ ...ficha, formato: 2 }))
    await nuevo().abrir(carpeta)
    expect(await entradasDe()).toEqual(DOS)
  })
})

describe('escribir', () => {
  const ia = { de: 'ia' as const, proyecto: 'Alfa', porque: 'lo probé' }
  it('una IA corrige con la huella que leyó; queda quién, desde dónde y por qué', async () => {
    const b = nuevo()
    await b.abrir(carpeta)
    const ruta = 'juegos/mapas.md'
    const r = await b.guardar(carpeta, { ruta, texto: 'Otra.\n', huella: huellaDe(UNA[ruta]), ...ia })
    expect(r).toEqual({ tipo: 'ok', huella: huellaDe('Otra.\n') })
    expect((await b.versiones(carpeta, ruta))[0]).toMatchObject(ia)
    expect(await leer(ruta)).toBe('Otra.\n')
  })
  it('dos a la vez sobre la misma: entra la primera y la segunda recibe que cambió', async () => {
    const b = nuevo()
    await b.abrir(carpeta)
    const ruta = 'juegos/mapas.md'
    const huella = huellaDe(UNA[ruta])
    const [una, otra] = await Promise.all([
      b.guardar(carpeta, { ruta, texto: 'Primera.\n', huella, ...ia }),
      b.guardar(carpeta, { ruta, texto: 'Segunda.\n', huella, ...ia }),
    ])
    expect(una.tipo).toBe('ok')
    expect(otra).toEqual({ tipo: 'cambio', huella: huellaDe('Primera.\n') })
    expect(await leer(ruta)).toBe('Primera.\n')
  })
  it('editada a mano entre la lectura y la escritura, también cambió, y esa versión queda guardada', async () => {
    const b = nuevo()
    await b.abrir(carpeta)
    const ruta = 'juegos/mapas.md'
    await poner(ruta, 'A mano.\n')
    const r = await b.guardar(carpeta, { ruta, texto: 'IA.\n', huella: huellaDe(UNA[ruta]), ...ia })
    expect(r.tipo).toBe('cambio')
    const [mano, primera] = await b.versiones(carpeta, ruta)
    expect(mano).toMatchObject({ de: 'a-mano' })
    await b.volver(carpeta, primera?.id ?? '', 'despues')
    expect(await leer(ruta)).toBe(UNA[ruta])
    await b.volver(carpeta, mano?.id ?? '', 'despues')
    expect(await leer(ruta)).toBe('A mano.\n')
  })
  it('una nueva entra; una que ya está, un `.py`, una ruta de afuera o un archivo sin su entrada, no', async () => {
    const b = nuevo()
    await b.abrir(carpeta)
    const g = async (ruta: string, huella: string | null = null) =>
      (await b.guardar(carpeta, { ruta, texto: 'x', huella, ...ia })).tipo
    expect(await g('desarrollo/nueva.md')).toBe('ok')
    expect(await g('desarrollo/nueva/a.css')).toBe('ok')
    expect(await g('juegos/mapas.md')).toBe('cambio')
    expect(await g('juegos/sonidos/otro.py')).toBe('error')
    expect(await g('../../fuera.md')).toBe('error')
    expect(await g('juegos/nadie/a.css')).toBe('error')
    expect(await g('juegos/Mapas.md')).toBe('error')
    expect(await readdir(base)).toEqual(['Iridium', 'semilla'])
  })
  it('borrar se deshace, con sus archivos', async () => {
    const b = nuevo()
    await b.abrir(carpeta)
    expect(await b.borrar(carpeta, 'diseno/estilos.md')).toMatchObject({ tipo: 'ok' })
    expect(await hay('diseno/estilos')).toBe(false)
    const [borrada] = await b.versiones(carpeta, 'diseno/estilos.md')
    await b.volver(carpeta, borrada?.id ?? '', 'antes')
    expect(await entradasDe()).toEqual(UNA)
  })
  it('un área que es un enlace a otra carpeta no se escribe', async () => {
    await nuevo().abrir(carpeta)
    await mkdir(join(base, 'afuera'))
    await symlink(join(base, 'afuera'), join(carpeta, 'desarrollo'), 'junction')
    await expect(
      nuevo().guardar(carpeta, { ruta: 'desarrollo/x.md', texto: 'x', huella: null, ...ia }),
    ).rejects.toThrow('fuera de la carpeta')
    expect(await readdir(join(base, 'afuera'))).toEqual([])
  })
  it('notar anota lo editado por fuera una sola vez', async () => {
    const b = nuevo()
    await b.abrir(carpeta)
    const antes = (await b.cambios(carpeta)).length
    await poner('juegos/mapas.md', 'A mano.\n')
    await b.notar(carpeta)
    await b.notar(carpeta)
    expect((await b.cambios(carpeta)).slice(antes)).toMatchObject([
      { de: 'a-mano', entrada: 'juegos/mapas.md' },
    ])
  })
})

describe('un corte a mitad de camino', () => {
  const DOS = { ...UNA, 'juegos/mapas.md': 'Dos.\n', 'diseno/estilos/papel.css': ':root { --a: 2 }\n' }
  /** Deja la carpeta como si se hubiera cortado con el cambio ya escrito aparte y sin aplicar. */
  async function cortada(): Promise<void> {
    await nuevo().abrir(carpeta)
    const antes = await foto(carpeta)
    await sembrar(DOS, DIA2)
    await cp(carpeta, join(base, 'copia'), { recursive: true })
    // Se frena justo antes de aplicar.
    const b = nuevo() as unknown as { aplicar: () => Promise<void>; abrir: (c: string) => Promise<void> }
    b.aplicar = async () => {
      throw new Error('corte')
    }
    await expect(b.abrir(carpeta)).rejects.toThrow('corte')
    const despues = await foto(carpeta)
    for (const r of Object.keys(antes)) expect(despues[r], r).toBe(antes[r])
  }
  it('con el cambio escrito y sin aplicar, al abrir se termina', async () => {
    await cortada()
    await nuevo().abrir(carpeta)
    expect(await entradasDe()).toEqual(DOS)
    expect(await hay('.iridium/pendiente')).toBe(false)
    expect((await nuevo().cambios(carpeta)).filter((c) => c.de === 'a-mano')).toEqual([])
  })
  it('con un archivo ya cambiado y otro no, también, y cada cambio queda anotado una vez', async () => {
    await cortada()
    await poner('juegos/mapas.md', DOS['juegos/mapas.md'])
    await nuevo().abrir(carpeta)
    expect(await entradasDe()).toEqual(DOS)
    const cambios = await nuevo().cambios(carpeta)
    expect(cambios.filter((c) => c.entrada === 'juegos/mapas.md').map((c) => c.de)).toEqual([
      'publicada',
      'publicada',
    ])
  })
  it('aplicado entero pero sin borrar lo pendiente, repetirlo no cambia nada', async () => {
    await cortada()
    await cp(join(carpeta, '.iridium', 'pendiente'), join(base, 'pendiente'), { recursive: true })
    await nuevo().abrir(carpeta)
    const antes = await foto(carpeta)
    await rename(join(base, 'pendiente'), join(carpeta, '.iridium', 'pendiente'))
    await nuevo().abrir(carpeta)
    expect(await foto(carpeta)).toEqual(antes)
  })
  it('si tocaste una entrada después del corte, esa queda y la nueva espera', async () => {
    await cortada()
    await poner('juegos/mapas.md', 'Mía.\n')
    await nuevo().abrir(carpeta)
    expect(await leer('juegos/mapas.md')).toBe('Mía.\n')
    expect(await leer('diseno/estilos/papel.css')).toBe(DOS['diseno/estilos/papel.css'])
    expect(await leer('.iridium/nuevas/juegos/mapas.md')).toBe(DOS['juegos/mapas.md'])
  })
  it('un plan a medio escribir se descarta, y uno roto se aparta sin frenar lo que sigue', async () => {
    await nuevo().abrir(carpeta)
    await mkdir(join(carpeta, '.iridium', 'pendiente.tmp'))
    await mkdir(join(carpeta, '.iridium', 'pendiente'))
    await poner('.iridium/pendiente/plan.json', '{"cambi')
    await sembrar(DOS, DIA2)
    await nuevo().abrir(carpeta)
    expect(await entradasDe()).toEqual(DOS)
    expect((await readdir(join(carpeta, '.iridium'))).filter((n) => n.startsWith('pendiente'))).toEqual([
      'pendiente.roto',
    ])
  })
  it('el resto de un corte nunca queda entre las entradas ni entre las versiones, y al abrir se borra', async () => {
    await cortada()
    const temporal = join(carpeta, '.iridium', 'temporal')
    await mkdir(temporal, { recursive: true })
    await writeFile(join(temporal, 'a-medias'), 'a med')
    movidos.length = 0
    await nuevo().abrir(carpeta)
    const alDestino = movidos.filter(([, a]) => /\.(?:md|css|py|json)$/.test(a))
    expect(alDestino.some(([, a]) => a === join(carpeta, 'diseno', 'estilos', 'papel.css'))).toBe(true)
    expect(alDestino.filter(([de]) => dirname(de) !== temporal)).toEqual([])
    expect(await hay('.iridium/temporal/a-medias')).toBe(false)
    expect(await entradasDe()).toEqual(DOS)
  })
  it('una creación cortada no deja la carpeta a medias: se arma de nuevo', async () => {
    const armando = join(dirname(carpeta), '.Biblioteca.armando', 'juegos')
    await mkdir(armando, { recursive: true })
    await writeFile(join(armando, 'mapas.md'), 'a med')
    await nuevo().abrir(carpeta)
    expect(await entradasDe()).toEqual(UNA)
    expect(await readdir(dirname(carpeta))).toEqual(['Biblioteca'])
  })
})

describe('mudarla', () => {
  it('con otra carpeta, sigue con sus versiones y sus cambios, y nadie escribe mientras se mueve', async () => {
    const b = nuevo()
    await b.abrir(carpeta)
    await poner('juegos/mapas.md', 'Mía.\n')
    await b.notar(carpeta)
    const antes = await foto(carpeta)
    const otra = join(base, 'Otra', 'Biblioteca')
    const orden: string[] = []
    await Promise.all([
      b.aparte(carpeta, async () => {
        await mkdir(dirname(otra))
        await rename(carpeta, otra)
        orden.push('mudada')
      }),
      b.notar(otra).then(() => orden.push('notar')),
    ])
    expect(orden).toEqual(['mudada', 'notar'])
    await b.abrir(otra)
    expect(await foto(otra)).toEqual(antes)
  })
})

describe('la semilla que arma `armar-plugins.mjs`', () => {
  it('trae todo lo de `recursos/biblioteca`, con las huellas que calcula la app', async () => {
    const recursos = join(base, 'recursos')
    await cp(resolve('recursos'), recursos, { recursive: true })
    await mkdir(join(recursos, 'biblioteca', 'juegos', 'generar-mundos', '__pycache__'), { recursive: true })
    await promisify(execFile)(process.execPath, [resolve('tools/armar-plugins.mjs')], { cwd: base })
    const { ficha, archivos } = await leerPublicada(join(base, 'out', 'biblioteca'))
    const real = await foto(resolve('recursos', 'biblioteca'))
    expect(Object.keys(ficha.archivos).sort()).toEqual(Object.keys(real).sort())
    for (const [ruta, texto] of Object.entries(real)) expect(archivos.get(ruta)?.datos.toString()).toBe(texto)
    expect(Object.keys(real).filter((r) => r.endsWith('.py')).length).toBeGreaterThan(0)
    expect((await readdir(join(base, 'out', 'plugins', 'iridium', 'skills'))).sort()).toEqual([
      'biblioteca',
      'iridium',
    ])
  })
})
