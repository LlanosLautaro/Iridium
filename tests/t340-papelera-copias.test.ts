// La papelera de las copias en paralelo (T-340, D-407): cerrar una copia nunca borra lo que git ignora y alguien hizo
// ahí. Con repositorios de verdad: lo que se guarda, lo que se vuelve a generar, lo que el proyecto ya tiene, los
// enlaces, un reintento, la papelera llena y lo que se le dice a la IA del proyecto.
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readdir, readFile, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Paralelo } from '../src/main/app/paralelo'
import {
  hacerLugar,
  ignoradasDeEstado,
  instruccionPapelera,
  seVuelveAGenerar,
  sinContar,
} from '../src/main/core/papelera'
import { borrarCopia, crearCopia, faltaParaTerminar, mismaRuta } from '../src/main/infra/copias'
import { enPapelera, limpiarPapelera } from '../src/main/infra/papelera'
import { repoModelo } from './preparar/repo-modelo'

const DIA = 24 * 60 * 60_000
vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 })

describe('lo que se calcula sin disco', () => {
  const carpeta = (nombre: string, alLado: string[], mas = {}) =>
    seVuelveAGenerar({ nombre, alLado, propios: [], padre: '', arriba: [], ...mas })

  it('lo que se vuelve a generar, por lo que tiene al lado; ante la duda, se guarda', () => {
    expect(carpeta('node_modules', [])).toBe(true)
    expect(carpeta('dist', ['package.json'])).toBe(true)
    expect(carpeta('dist', ['LEEME.md'])).toBe(false)
    expect(carpeta('build', ['modelo.blend'])).toBe(false)
    expect(carpeta('Intermediate', ['Juego.uproject'])).toBe(true)
    expect(carpeta('Content', ['Juego.uproject'])).toBe(false)
    expect(carpeta('Saved', ['Juego.uproject'])).toBe(false)
    expect(carpeta('Logs', [], { padre: 'Saved', arriba: ['Juego.uproject'] })).toBe(true)
    expect(carpeta('Autosaves', [], { padre: 'Saved', arriba: ['Juego.uproject'] })).toBe(false)
    expect(carpeta('Library', ['Assets', 'ProjectSettings'])).toBe(true)
  })

  it('las ignoradas de git status, con espacios y acentos', () => {
    expect(ignoradasDeEstado('?? a.txt\0!! Contenido/Mi niña.fbx\0!! node_modules/\0')).toEqual([
      'Contenido/Mi niña.fbx',
      'node_modules',
    ])
  })

  it('hace lugar con lo vencido y lo más viejo de más de una semana; lo que quedó al cerrar conserva su semana', () => {
    const f = (id: string, dias: number, bytes: number) => ({ id, cuando: 100 * DIA - dias * DIA, bytes })
    const ids = (r: { sobran: { id: string }[]; entra: boolean }) => [r.sobran.map((x) => x.id), r.entra]
    // Con las tres últimas, que nunca se borran solas (T-407).
    const hay = [
      f('vencida', 31, 1),
      f('vieja', 20, 5),
      f('media', 10, 3),
      f('nueva', 2, 2),
      ...['x', 'y', 'z'].map((id) => f(id, 1, 0)),
    ]
    expect(ids(hacerLugar(hay, 1, 100 * DIA, 20))).toEqual([['vencida'], true])
    expect(ids(hacerLugar(hay, 3, 100 * DIA, 10))).toEqual([['vencida', 'vieja'], true])
    expect(ids(hacerLugar(hay, 9, 100 * DIA, 10))).toEqual([['vencida'], false])
    // Más grande que el tope, con la papelera vacía: entra (ya está en el disco).
    expect(ids(hacerLugar([], 50, 100 * DIA, 10))).toEqual([[], true])
  })
})

let raiz: string
let alfa: string
let datos: string

const git = (carpeta: string, ...args: string[]) =>
  execFileSync('git', ['-C', carpeta, ...args], { encoding: 'utf8', windowsHide: true })
async function escribir(carpeta: string, ruta: string, contenido: string): Promise<void> {
  await mkdir(join(carpeta, ruta, '..'), { recursive: true })
  await writeFile(join(carpeta, ruta), contenido, 'utf8')
}
const papelera = async () => {
  const proyectos = await readdir(join(datos, 'papelera')).catch(() => [])
  return (await Promise.all(proyectos.map((p) => enPapelera(join(datos, 'papelera', p))))).flat()
}

const muestra = repoModelo(async (en) => {
  git(en, 'init', '-q', '-b', 'dev')
  git(en, 'config', 'user.name', 'Prueba')
  git(en, 'config', 'user.email', 'prueba@ejemplo.com')
  git(en, 'config', 'core.autocrlf', 'false')
  await escribir(en, '.gitignore', 'node_modules/\ndist/**\nContenido/\n*.fbx\n.env\n')
  await escribir(en, 'package.json', '{}\n')
  await escribir(en, 'docs/estado.md', '# Estado\n')
  git(en, 'add', '-A')
  git(en, 'commit', '-qm', 'inicio')
})

beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-t340-'))
  alfa = join(raiz, 'Alfa')
  datos = join(raiz, 'datos')
  await muestra(alfa)
})
afterEach(async () => {
  await rm(raiz, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
})

describe('cerrar una copia', () => {
  it('lo ignorado que se hizo ahí queda entero en la papelera, en su misma ruta', async () => {
    const c = await crearCopia(datos, alfa, 'armas', 5)
    await escribir(c.carpeta, 'Contenido/Armas/Mi niña.uasset', 'modelo')
    await escribir(c.carpeta, 'arte/guardia.fbx', 'guardia')
    // Para git no hay nada pendiente: por eso se perdía.
    expect(await faltaParaTerminar(c)).toBeNull()
    const g = await borrarCopia(datos, c)
    expect(existsSync(c.carpeta)).toBe(false)
    expect(g).toMatchObject({ frente: 'armas', archivos: 2, bytes: 13 })
    const [p] = await papelera()
    expect(p?.nombres).toEqual(['arte/guardia.fbx', 'Contenido/Armas/Mi niña.uasset'])
    expect(await readFile(join(p?.carpeta ?? '', 'Contenido/Armas/Mi niña.uasset'), 'utf8')).toBe('modelo')
    expect(await readFile(join(p?.carpeta ?? '', 'arte/guardia.fbx'), 'utf8')).toBe('guardia')
  })

  it('no guarda lo que se genera, los enlaces ni lo que el proyecto ya tiene igual; lo distinto, sí', async () => {
    const c = await crearCopia(datos, alfa, 'armas', 5)
    await escribir(c.carpeta, 'node_modules/x/index.js', 'x')
    await escribir(c.carpeta, 'dist/app/app.js', 'x')
    const afuera = join(raiz, 'afuera')
    await escribir(afuera, 'grande.bin', 'no se toca')
    await mkdir(join(c.carpeta, 'Contenido'))
    await symlink(afuera, join(c.carpeta, 'Contenido', 'enlace'), 'junction')
    await escribir(alfa, '.env', 'CLAVE=1')
    await escribir(c.carpeta, '.env', 'CLAVE=1')
    await escribir(alfa, 'a.fbx', 'viejo')
    expect(await borrarCopia(datos, c)).toBeNull()
    expect(await papelera()).toEqual([])
    expect(await readFile(join(afuera, 'grande.bin'), 'utf8')).toBe('no se toca')

    const d = await crearCopia(datos, alfa, 'armas', 6)
    await escribir(d.carpeta, 'a.fbx', 'nuevo')
    expect((await borrarCopia(datos, d))?.nombres).toEqual(['a.fbx'])
    expect(await readFile(join(alfa, 'a.fbx'), 'utf8')).toBe('viejo')
  })

  it('descartar también guarda lo ignorado', async () => {
    const c = await crearCopia(datos, alfa, 'armas', 5)
    await escribir(c.carpeta, 'sin-guardar.txt', 'x')
    await escribir(c.carpeta, 'nuevo/b.fbx', 'b')
    const g = await borrarCopia(datos, c, true)
    expect(g).toMatchObject({ nombres: ['nuevo/b.fbx'], descartada: true })
  })

  it('una copia que git ya no reconoce se descarta guardando todo lo que tiene', async () => {
    const c = await crearCopia(datos, alfa, 'armas', 5)
    await escribir(c.carpeta, 'Contenido/m.uasset', 'm')
    await rm(join(c.carpeta, '.git'))
    await writeFile(join(c.carpeta, '.git'), 'gitdir: C:/no/existe\n')
    expect((await borrarCopia(datos, c, true))?.nombres).toEqual(['Contenido/m.uasset'])
  })

  it('un reintento no repite la entrada, se queda con lo último y no pierde lo de antes', async () => {
    const c = await crearCopia(datos, alfa, 'armas', 5)
    await escribir(c.carpeta, 'a.fbx', 'uno')
    await escribir(c.carpeta, 'b.fbx', 'b')
    const { guardarEnPapelera } = await import('../src/main/infra/papelera')
    await guardarEnPapelera(datos, c, ['a.fbx', 'b.fbx'])
    // El borrado se cortó después de llevarse uno, y el otro cambió.
    await rm(join(c.carpeta, 'b.fbx'))
    await rm(join(c.carpeta, 'a.fbx'))
    await escribir(c.carpeta, 'a.fbx', 'dos')
    await borrarCopia(datos, c)
    const todo = await papelera()
    expect(todo).toHaveLength(1)
    expect(todo[0]?.nombres).toEqual(['a.fbx', 'b.fbx'])
    expect(await readFile(join(todo[0]?.carpeta ?? '', 'a.fbx'), 'utf8')).toBe('dos')
  })

  it('con la papelera llena no se borra la copia; al mes, lo guardado se va', async () => {
    const c = await crearCopia(datos, alfa, 'armas', 5)
    await escribir(c.carpeta, 'a.fbx', '12345')
    await borrarCopia(datos, c, false, { ahora: 10 * DIA, tope: 6 })
    // Otras tres más nuevas, vacías: la primera deja de estar entre las últimas del proyecto (T-407).
    for (const i of [1, 2, 3]) {
      const x = await crearCopia(datos, alfa, 'mapa', i * 1000)
      await escribir(x.carpeta, `${i}.fbx`, '')
      await borrarCopia(datos, x, false, { ahora: 10 * DIA + i, tope: 6 })
    }
    const d = await crearCopia(datos, alfa, 'armas', 99_000)
    await escribir(d.carpeta, 'b.fbx', '67890')
    await expect(borrarCopia(datos, d, false, { ahora: 11 * DIA, tope: 6 })).rejects.toThrow('llena')
    expect(await readFile(join(d.carpeta, 'b.fbx'), 'utf8')).toBe('67890')
    expect(await papelera()).toHaveLength(4)
    // A los ocho días lo viejo deja lugar.
    await borrarCopia(datos, d, false, { ahora: 19 * DIA, tope: 6 })
    expect((await papelera()).map((f) => f.nombres[0])).toEqual(['b.fbx', '3.fbx', '2.fbx', '1.fbx'])
    await limpiarPapelera(datos, 48 * DIA)
    expect(await papelera()).toHaveLength(1)
    await limpiarPapelera(datos, 50 * DIA)
    expect(await papelera()).toEqual([])
  })
})

it('la IA del proyecto se entera de lo que quedó; de lo descartado o ya contado, no', async () => {
  const p = new Paralelo({
    datos,
    trabajando: () => false,
    mandar: async () => {},
    aLaVez: async () => 2,
    alCambio: () => {},
    ahora: () => 1000,
    ultimoEstado: async () => 500,
  })
  const frentes = [{ clave: 'armas', nombre: 'Armas', toca: ['src/armas'], choques: [] }]
  const c = await p.empezar(alfa, 'armas', frentes)
  await escribir(c.carpeta, 'arte/guardia.fbx', 'guardia')
  await p.terminar(c.carpeta)
  const dice = await p.instruccion(alfa)
  expect(dice).toContain('`arte/guardia.fbx`')
  const [f] = await p.papelera(alfa)
  expect(f && mismaRuta(f.proyecto, alfa)).toBe(true)
  expect(dice).toContain(f?.carpeta)
  if (!f) throw new Error('falta la ficha')
  // Se sigue diciendo hasta un commit de `estado.md` posterior a decirlo; uno anterior no cuenta (la copia se cerró
  // mientras la IA del proyecto trabajaba y ella guardó sin saberlo).
  expect(f.dicha).toBe(1000)
  const { dicha: _d, ...sinDecir } = f
  expect(sinContar([sinDecir], 5000)).toHaveLength(1)
  expect(sinContar([f], 999)).toHaveLength(1)
  expect(sinContar([f], 1000)).toEqual([])
  expect(sinContar([{ ...sinDecir, descartada: true }], 500)).toEqual([])
  expect(sinContar([sinDecir], null)).toEqual([])
  expect(instruccionPapelera([])).toBeNull()
})

it('un commit de estado.md entre que se cierra la copia y el mensaje siguiente no la da por contada', async () => {
  let estado = 500
  let ahora = 1000
  const p = new Paralelo({
    datos,
    trabajando: () => false,
    mandar: async () => {},
    aLaVez: async () => 2,
    alCambio: () => {},
    ahora: () => ahora,
    ultimoEstado: async () => estado,
  })
  const c = await p.empezar(alfa, 'armas', [
    { clave: 'armas', nombre: 'Armas', toca: ['src/armas'], choques: [] },
  ])
  await escribir(c.carpeta, 'arte/guardia.fbx', 'guardia')
  await p.terminar(c.carpeta)
  estado = 2000
  ahora = 3000
  expect(await p.instruccion(alfa)).toContain('guardia.fbx')
  estado = 4000
  expect(await p.instruccion(alfa)).toBeNull()
})
