// T-385: al juntar una copia, `decisiones.md` y `trabajo.md` se unen sin mirar el final de línea (con distinto final, la
// lista quedaba entera dos veces), y una unión que dejaría códigos repetidos no entra: los nombra y dice cómo seguir.
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect } from 'vitest'
import { comoSacarRepetidos, pedidoJuntarChoca } from '../src/compartido/juntar'
import { Paralelo } from '../src/main/app/paralelo'
import {
  type Copia,
  contarCodigos,
  escribirCopias,
  leerCopias,
  repetidosNuevos,
} from '../src/main/core/paralelo'
import { crearCopia, guardarCopias, juntar, traerALaCopia } from '../src/main/infra/copias'
import { it } from './preparar/partes'
import { repoModelo } from './preparar/repo-modelo'

const TRABAJO = 'docs/trabajo.md'
const DECISIONES = 'docs/decisiones.md'

let raiz: string
let alfa: string
let datos: string

const git = (carpeta: string, ...args: string[]) =>
  execFileSync('git', args, { cwd: carpeta, encoding: 'utf8', windowsHide: true })
const commit = (carpeta: string, mensaje: string) => {
  git(carpeta, 'add', '-A')
  git(carpeta, 'commit', '-qm', mensaje)
}
const poner = (carpeta: string, ruta: string, texto: string) => writeFile(join(carpeta, ruta), texto)
const leer = (carpeta: string, ruta: string) => readFile(join(carpeta, ruta), 'utf8')
const win = (t: string) => t.replaceAll('\n', '\r\n')
const cabeza = (carpeta: string) => git(carpeta, 'rev-parse', 'HEAD')

const item = (n: number, titulo = `Cosa ${n}`) =>
  `\n## T-${n} — ${titulo}\nEstado: pendiente\nTexto de ${n}.\n`
const lista = (...n: number[]) => `# Trabajo\n${n.map((x) => item(x)).join('')}`
const decision = (...n: number[]) =>
  `# Decisiones\n${n.map((x) => `\n## D-${x} — Cosa ${x}\nVa así: ${x}.\n`).join('')}`
const codigos = (texto: string, ruta = TRABAJO) => [...contarCodigos(ruta, texto)].sort()

/** Alfa con sus dos listas, y una copia. */
async function armar(trabajo: string, decisiones = decision(1)): Promise<Copia> {
  await poner(alfa, TRABAJO, trabajo)
  await poner(alfa, DECISIONES, decisiones)
  commit(alfa, 'inicio')
  return crearCopia(datos, alfa, 'biblioteca')
}

/** Alfa recién iniciado, sin ningún commit: cada prueba escribe sus listas. */
const alfaVacio = repoModelo(async (en) => {
  await mkdir(join(en, 'docs'), { recursive: true })
  git(en, 'init', '-q', '-b', 'dev')
  git(en, 'config', 'user.name', 'Prueba')
  git(en, 'config', 'user.email', 'prueba@ejemplo.com')
  git(en, 'config', 'core.autocrlf', 'false')
})

beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-t385-'))
  alfa = join(raiz, 'Alfa')
  datos = join(raiz, 'datos')
  await alfaVacio(alfa)
})

afterEach(async () => {
  await rm(raiz, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
})

describe('el final de línea no cuenta', () => {
  for (const quien of ['la copia', 'el proyecto']) {
    it(`${quien} pasó la lista a Windows: queda una sola, con lo de los dos`, async () => {
      const c = await armar(lista(1, 2))
      const deCopia = quien === 'la copia' ? win : (t: string) => t
      const delProyecto = quien === 'la copia' ? (t: string) => t : win
      await poner(c.carpeta, TRABAJO, deCopia(lista(1, 2, 3)))
      await poner(c.carpeta, DECISIONES, deCopia(decision(1, 2)))
      await poner(c.carpeta, 'docs/otro.txt', 'a\r\nb\r\n')
      commit(c.carpeta, 'la copia')
      await poner(alfa, TRABAJO, delProyecto(lista(1, 2, 4)))
      await poner(alfa, DECISIONES, delProyecto(decision(1, 3)))
      await poner(alfa, 'docs/mas.txt', 'a\nb\r\n')
      commit(alfa, 'el proyecto')
      const configuracion = await leer(alfa, '.git/config')

      // Del proyecto a la copia.
      expect(await traerALaCopia(c)).toEqual({ resultado: 'juntado', commits: 1 })
      const unida = await leer(c.carpeta, TRABAJO)
      expect(codigos(unida)).toEqual([1, 2, 3, 4].map((n) => [`T-${n}`, 1]))
      expect(unida.match(/Texto de \d/g)).toHaveLength(4)
      expect(codigos(await leer(c.carpeta, DECISIONES), DECISIONES)).toEqual(
        [1, 2, 3].map((n) => [`D-${n}`, 1]),
      )
      expect(git(c.carpeta, 'status', '--porcelain')).toBe('')
      // El merge es de verdad: tiene lo de los dos detrás.
      expect(git(c.carpeta, 'rev-list', '--parents', '-1', 'HEAD').trim().split(' ')).toHaveLength(3)

      // De la copia al proyecto.
      expect(await juntar(c)).toMatchObject({ resultado: 'juntado', commits: 2 })
      const final = await leer(alfa, TRABAJO)
      expect(final).toBe(unida)
      // Con el final de línea que ya tenía el proyecto, sin mezclar.
      expect(final).toBe(delProyecto(final.replaceAll('\r\n', '\n')))
      expect(await leer(alfa, 'docs/otro.txt')).toBe('a\r\nb\r\n')
      expect(await leer(alfa, 'docs/mas.txt')).toBe('a\nb\r\n')
      expect(git(alfa, 'status', '--porcelain')).toBe('')
      expect(await leer(alfa, '.git/config')).toBe(configuracion)
    })
  }

  it('también directo al proyecto, y con un cambio en un ítem que ya estaba', async () => {
    const c = await armar(lista(1, 2))
    await poner(c.carpeta, TRABAJO, win(lista(1, 2, 3)).replace('Estado: pendiente', 'Estado: hecho'))
    commit(c.carpeta, 'la copia')
    await poner(alfa, TRABAJO, lista(1, 2, 4))
    commit(alfa, 'el proyecto')
    expect(await juntar(c)).toMatchObject({ resultado: 'juntado' })
    const final = await leer(alfa, TRABAJO)
    expect(codigos(final)).toEqual([1, 2, 3, 4].map((n) => [`T-${n}`, 1]))
    expect(final.match(/Estado: \w+/g)).toEqual(['Estado: hecho', ...Array(3).fill('Estado: pendiente')])
  })

  it('dos decisiones con renglones iguales entran enteras, sin mezclar sus textos', async () => {
    const d = (n: number, que: string) =>
      `\n## D-${n} — ${que}\n- **Fecha:** 2026-12-31\n- **Estado:** vigente\n\n**Contexto:** ${que}.\n\n**Decisión:** ${que}, sí.\n`
    const c = await armar(lista(1), `# Decisiones\n${d(1, 'Inicio')}`)
    for (const [i, pasar] of [(t: string) => t, win].entries()) {
      const antes = (await leer(alfa, DECISIONES)).replaceAll('\r\n', '\n')
      const [suya, otra] = [d(10 + i, `De la copia ${i}`), d(20 + i, `Del proyecto ${i}`)]
      await poner(c.carpeta, DECISIONES, pasar(antes + suya))
      commit(c.carpeta, 'la copia')
      await poner(alfa, DECISIONES, antes + otra)
      commit(alfa, 'el proyecto')
      expect(await juntar(c)).toMatchObject({ resultado: 'juntado' })
      expect(await leer(alfa, DECISIONES)).toBe(antes + suya + otra)
    }
  })

  it('lo que las dos ya tenían igual no se repite', async () => {
    const c = await armar(lista(1))
    // Las dos sumaron el T-2 por su lado, idéntico, y cada una algo más.
    await poner(c.carpeta, TRABAJO, lista(1, 2, 3))
    commit(c.carpeta, 'la copia')
    await poner(alfa, TRABAJO, lista(1, 2, 4))
    commit(alfa, 'el proyecto')
    expect(await juntar(c)).toMatchObject({ resultado: 'juntado' })
    expect(codigos(await leer(alfa, TRABAJO))).toEqual([1, 2, 3, 4].map((n) => [`T-${n}`, 1]))
  })

  it('el mismo cambio de los dos en un ítem queda una vez, aunque uno cambie también el renglón de al lado', async () => {
    const c = await armar(lista(1, 2))
    const hecho = (n: number) => item(n).replace('pendiente', 'hecho')
    const cierre = '# Trabajo\n'
    // El T-2 es el último: el cambio queda pegado a los ítems nuevos.
    await poner(c.carpeta, TRABAJO, cierre + hecho(1) + hecho(2) + item(3))
    commit(c.carpeta, 'la copia')
    const otroTexto = (n: number) => hecho(n).replace(`Texto de ${n}.`, `Otro texto de ${n}.`)
    await poner(alfa, TRABAJO, cierre + otroTexto(1) + otroTexto(2) + item(4))
    commit(alfa, 'el proyecto')
    expect(await juntar(c)).toMatchObject({ resultado: 'juntado' })
    const final = await leer(alfa, TRABAJO)
    expect(final.match(/Estado: hecho/g)).toHaveLength(2)
    expect(final.match(/Estado: pendiente/g)).toHaveLength(2)
    expect(final).toContain('Otro texto de 1.')
    expect(codigos(final)).toEqual([1, 2, 3, 4].map((n) => [`T-${n}`, 1]))
    expect(final.endsWith(item(3) + item(4))).toBe(true)
  })

  it('con una decisión igual en los dos, las nuevas de cada uno tampoco se mezclan', async () => {
    const d = (n: number) =>
      `\n## D-${n} — Cosa ${n}\n- **Fecha:** 2026-12-31\n- **Estado:** vigente\n\n**Decisión:** va ${n}.\n`
    const c = await armar(lista(1), `# Decisiones\n${d(1)}`)
    await poner(c.carpeta, DECISIONES, `# Decisiones\n${d(1)}${d(2)}${d(3)}`)
    commit(c.carpeta, 'la copia')
    await poner(alfa, DECISIONES, `# Decisiones\n${d(1)}${d(4)}${d(2)}`)
    commit(alfa, 'el proyecto')
    expect(await juntar(c)).toMatchObject({ resultado: 'juntado' })
    const final = await leer(alfa, DECISIONES)
    for (const n of [1, 2, 3, 4]) expect(final.split(d(n))).toHaveLength(2)
  })

  it('un choque en otro archivo la deja como estaba', async () => {
    const c = await armar(lista(1))
    await poner(c.carpeta, TRABAJO, win(lista(1, 2)))
    await poner(c.carpeta, 'a.txt', 'uno\n')
    commit(c.carpeta, 'la copia')
    await poner(alfa, TRABAJO, lista(1, 3))
    await poner(alfa, 'a.txt', 'dos\n')
    commit(alfa, 'el proyecto')
    const antes = cabeza(c.carpeta)
    expect(await juntar(c)).toEqual({ resultado: 'choca', archivos: ['a.txt'] })
    expect(cabeza(c.carpeta)).toBe(antes)
    expect(git(c.carpeta, 'status', '--porcelain')).toBe('')
  })

  it('con `text` en los atributos no queda nada como cambiado', async () => {
    const c = await armar(win(lista(1)))
    await poner(c.carpeta, '.gitattributes', '*.md text\n')
    await poner(c.carpeta, TRABAJO, lista(1, 2))
    commit(c.carpeta, 'la copia')
    await poner(alfa, TRABAJO, win(lista(1, 3)))
    commit(alfa, 'el proyecto')
    expect(await juntar(c)).toMatchObject({ resultado: 'juntado' })
    expect(codigos(await leer(alfa, TRABAJO))).toEqual([1, 2, 3].map((n) => [`T-${n}`, 1]))
    expect(git(c.carpeta, 'status', '--porcelain')).toBe('')
  })
})

describe('una unión con códigos repetidos no entra', () => {
  /** Los dos tomaron el T-3 para cosas distintas. */
  async function mismoNumero(): Promise<Copia> {
    const c = await armar(lista(1, 2))
    await poner(c.carpeta, TRABAJO, lista(1, 2) + item(3, 'De la copia'))
    commit(c.carpeta, 'la copia')
    await poner(alfa, TRABAJO, lista(1, 2) + item(3, 'Del proyecto'))
    commit(alfa, 'el proyecto')
    return c
  }

  it('no toca ninguno de los dos, los nombra y, con otro número, se junta', async () => {
    const c = await mismoNumero()
    const antes = [cabeza(alfa), cabeza(c.carpeta)]
    const choca = { resultado: 'choca', archivos: [TRABAJO], repetidos: ['T-3'] }
    expect(await traerALaCopia(c)).toEqual(choca)
    expect(await juntar(c)).toEqual(choca)
    expect([cabeza(alfa), cabeza(c.carpeta)]).toEqual(antes)
    expect(git(alfa, 'status', '--porcelain') + git(c.carpeta, 'status', '--porcelain')).toBe('')

    await poner(c.carpeta, TRABAJO, lista(1, 2) + item(4, 'De la copia'))
    commit(c.carpeta, 'otro número')
    expect(await juntar(c)).toMatchObject({ resultado: 'juntado' })
    expect(codigos(await leer(alfa, TRABAJO))).toEqual([1, 2, 3, 4].map((n) => [`T-${n}`, 1]))
  })

  it('tampoco si la unión se hizo a mano en la copia; al dejar uno solo, entra', async () => {
    const c = await mismoNumero()
    git(c.carpeta, 'merge', '-q', '--no-edit', 'dev', '-Xignore-cr-at-eol')
    const antes = cabeza(alfa)
    expect(await juntar(c)).toEqual({ resultado: 'choca', archivos: [TRABAJO], repetidos: ['T-3'] })
    expect(cabeza(alfa)).toBe(antes)
    await poner(c.carpeta, TRABAJO, lista(1, 2) + item(3, 'Una sola'))
    commit(c.carpeta, 'una sola')
    expect(await juntar(c)).toMatchObject({ resultado: 'juntado' })
  })

  it('una decisión repetida también', async () => {
    const c = await armar(lista(1))
    await poner(c.carpeta, DECISIONES, `${decision(1)}\n## D-2 — De la copia\n`)
    commit(c.carpeta, 'la copia')
    await poner(alfa, DECISIONES, `${decision(1)}\n## D-2 — Del proyecto\n`)
    commit(alfa, 'el proyecto')
    expect(await juntar(c)).toEqual({ resultado: 'choca', archivos: [DECISIONES], repetidos: ['D-2'] })
  })

  it('uno que ya estaba repetido no frena', async () => {
    const c = await armar(lista(1, 1, 2))
    await poner(c.carpeta, TRABAJO, win(lista(1, 1, 2, 3)))
    commit(c.carpeta, 'la copia')
    await poner(alfa, TRABAJO, lista(1, 1, 2, 4))
    commit(alfa, 'el proyecto')
    expect(await juntar(c)).toMatchObject({ resultado: 'juntado' })
    expect(codigos(await leer(alfa, TRABAJO))).toEqual([
      ['T-1', 2],
      ['T-2', 1],
      ['T-3', 1],
      ['T-4', 1],
    ])
  })

  it('la ventana y el avance lo saben, también al reabrir Iridium', async () => {
    const c = await mismoNumero()
    await guardarCopias(datos, { version: 1, copias: [{ ...c, porAvance: true }], terminadas: [] })
    const p = new Paralelo({
      datos,
      trabajando: () => false,
      mandar: async () => {},
      aLaVez: async () => 2,
      alCambio: () => {},
      ahora: () => 7,
    })
    await p.de(alfa)
    await p.alTerminarTurno(alfa)
    const choca = { cuando: 7, archivos: [TRABAJO], repetidos: ['T-3'] }
    expect((await p.vista(alfa))[0]?.choca).toEqual(choca)
    expect((await p.fueraDelAvance(async () => [])).chocan[0]).toMatchObject({ repetidos: ['T-3'] })
    const d = { version: 1 as const, copias: [{ ...c, choca }], terminadas: [] }
    expect(leerCopias(escribirCopias(d))).toEqual(d)
  })
})

it('el pedido nombra los códigos y dice cómo seguir', () => {
  const pedido = pedidoJuntarChoca([TRABAJO], 'dev', ['T-3', 'T-9'])
  expect(pedido).toContain(comoSacarRepetidos([TRABAJO], ['T-3', 'T-9'], 'dev'))
  for (const x of [
    'T-3, T-9',
    'iridium-numero',
    'git show dev:docs/trabajo.md',
    'git merge dev -Xignore-cr-at-eol',
  ])
    expect(pedido).toContain(x)
  expect(
    comoSacarRepetidos(
      [TRABAJO],
      Array.from({ length: 100 }, (_, i) => `T-${i}`),
      'dev',
    ),
  ).toContain('T-11 y 88 más')
})

it('cuenta los códigos como el control', () => {
  expect(codigos('## D-01 — a\n```\n## D-1 — en un ejemplo\n```\n### D-1: b\nver D-1\n', DECISIONES)).toEqual(
    [['D-1', 2]],
  )
  expect(repetidosNuevos(TRABAJO, lista(1, 1, 2, 2, 2), [lista(1, 1, 2, 2), lista(1)])).toEqual(['T-2'])
})
