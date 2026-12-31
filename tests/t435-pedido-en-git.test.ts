// T-435 (E-181) — Lo que Iridium escribe en `docs/trabajo.md` queda guardado en git: un pedido o una idea suelta frenaba
// lo que juntan los encargos. Con repositorios de verdad, la cola de `SubidaDeRespuestas` y `Paralelo`, armados como en
// `ipc/puente.ts`.
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  anotarIdea,
  borrarIdea,
  cambiarEstadoIdea,
  comentarIdea,
  guardarIdea,
  type LugarIdeas,
  lugarDeProyecto,
  lugarDeSueltas,
  motivoDeRechazo,
  moverIdea,
} from '../src/main/app/ideas'
import { pedirAIridium } from '../src/main/app/mcp-iridium'
import { Paralelo } from '../src/main/app/paralelo'
import { SubidaDeRespuestas } from '../src/main/app/subida'
import { soloCambian } from '../src/main/core/ideas'
import type { Copia } from '../src/main/core/paralelo'
import { crearCopia, juntar } from '../src/main/infra/copias'
import { guardarIdeas, memoriaDeSubida } from '../src/main/infra/sincronia'

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 })

const TRABAJO = '# Trabajo\n\n## T-1 — Algo\nEstado: pendiente\n'
let raiz: string
let alfa: string
let datos: string
let cola: SubidaDeRespuestas
let paralelo: Paralelo
let registro: string[]
let ocupado: boolean

const git = (carpeta: string, ...args: string[]) =>
  execFileSync('git', ['-C', carpeta, ...args], { encoding: 'utf8', windowsHide: true, stdio: 'pipe' })
const estado = () => git(alfa, 'status', '--porcelain', '--untracked-files=all')
const mensaje = () => git(alfa, 'log', '-1', '--format=%s').trim()
const delUltimo = () =>
  git(alfa, 'show', '--name-only', '--format=', 'HEAD').split(/\r?\n/).filter(Boolean).sort()
const escribir = async (carpeta: string, ruta: string, texto: string) => {
  await mkdir(join(carpeta, ruta, '..'), { recursive: true })
  await writeFile(join(carpeta, ruta), texto)
}
const leer = (carpeta: string) => readFile(join(carpeta, 'docs/trabajo.md'), 'utf8')

const crearCola = () =>
  new SubidaDeRespuestas(
    {
      nombre: 'Guardar ideas',
      subir: guardarIdeas,
      ocupado: async () => ocupado,
      registrar: (t) => registro.push(t),
      enFila: (ruta, f) => paralelo.sinCruzarse(ruta, f),
      memoria: memoriaDeSubida(join(datos, 'ideas-por-guardar.json')),
    },
    600_000,
    600_000,
  )
const lugar = (): LugarIdeas => ({ ...lugarDeProyecto(alfa), alEscribir: (c) => cola.anotar(alfa, c) })
const pedir = (codigo = 'T-2') =>
  pedirAIridium(join(raiz, 'Beta'), null, { titulo: 'Falta algo', texto: 'Hace falta.' }, undefined, {
    carpeta: alfa,
    numerar: async () => codigo,
    nombres: { de: async () => ({}), anotar: async () => {} },
    alEscribir: (c) => cola.anotar(alfa, c),
  })
/** Una copia de un encargo que cambia `trabajo.md` y ya guardó lo suyo. */
const copiaLista = async (): Promise<Copia> => {
  const c = await crearCopia(datos, alfa, 'biblioteca')
  await escribir(
    c.carpeta,
    'docs/trabajo.md',
    `${TRABAJO.replace('pendiente', 'hecho')}\n## T-9 — De la copia\nEstado: hecho\n`,
  )
  git(c.carpeta, 'commit', '-qam', 'la copia')
  return c
}

beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-t435-'))
  alfa = join(raiz, 'Alfa')
  datos = join(raiz, 'datos')
  registro = []
  ocupado = false
  await mkdir(alfa)
  git(alfa, 'init', '-q', '-b', 'dev')
  git(alfa, 'config', 'user.name', 'Prueba')
  git(alfa, 'config', 'user.email', 'prueba@ejemplo.com')
  git(alfa, 'config', 'core.autocrlf', 'false')
  await escribir(alfa, 'docs/README.md', await readFile('docs/README.md', 'utf8'))
  await escribir(alfa, 'docs/trabajo.md', TRABAJO)
  await escribir(alfa, 'src/lista.ts', 'export const a = 1\n')
  git(alfa, 'add', '-A')
  git(alfa, 'commit', '-qm', 'inicio')
  paralelo = new Paralelo({
    datos,
    trabajando: () => false,
    mandar: async () => {},
    aLaVez: async () => 2,
    alCambio: () => {},
    registrar: (t) => registro.push(t),
    guardarLoEscrito: (r) => cola.sinEsperar(r),
  })
  cola = crearCola()
})

afterEach(async () => {
  cola.cerrar()
  await cola.subirTodo()
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

describe('un pedido y lo que juntan los encargos', () => {
  it('se junta solo: el pedido queda en git y no se pierde nada', async () => {
    const c = await copiaLista()
    expect((await pedir()).ok).toBe(true)
    // Con el encargo por recibir la carpeta el proyecto cuenta como ocupado: se guarda igual, antes de juntar.
    ocupado = true
    expect((await paralelo.juntarDeEncargo(c)).resultado).toBe('juntado')
    expect(estado()).toBe('')
    const t = await leer(alfa)
    expect(t).toContain('## T-2 — Falta algo')
    expect(t).toContain('## T-9 — De la copia')
    expect(t).toContain('## T-1 — Algo\nEstado: hecho')
    expect(git(alfa, 'log', '--format=%s')).toContain('Ideas: T-2')
    expect(cola.pendientes(alfa)).toEqual([])
  })

  it('un pedido que llega mientras un encargo tiene la carpeta se guarda antes de soltarla', async () => {
    ocupado = true
    await pedir()
    await paralelo.guardarLoEscrito(alfa)
    expect(estado()).toBe('')
    expect(mensaje()).toBe('Ideas: T-2')
  })

  it('la vuelta de la cola y un juntado a la vez no se traban ni lo guardan dos veces', async () => {
    const c = await copiaLista()
    await pedir()
    const [, j] = await Promise.all([cola.ahora(alfa), paralelo.juntarDeEncargo(c)])
    expect(j.resultado).toBe('juntado')
    expect(estado()).toBe('')
    expect(git(alfa, 'log', '--format=%s').match(/Ideas: T-2/g)).toHaveLength(1)
  })

  it('si igual espera, el motivo nombra el archivo', async () => {
    const c = await copiaLista()
    await escribir(alfa, 'docs/trabajo.md', `${TRABAJO}\n## T-5 — De otro\nEstado: pendiente\n`)
    expect(await juntar(c)).toEqual({
      resultado: 'espera',
      motivo: 'El proyecto tiene cambios sin guardar en lo que trae la copia: docs/trabajo.md',
    })
  })
})

describe('qué entra en el commit', () => {
  it('solo trabajo.md: lo ajeno sigue como estaba, también lo preparado', async () => {
    await escribir(alfa, 'src/lista.ts', 'export const a = 2\n')
    await escribir(alfa, 'notas.md', 'preparado\n')
    git(alfa, 'add', 'notas.md')
    await pedir()
    await cola.ahora(alfa)
    expect(delUltimo()).toEqual(['docs/trabajo.md'])
    expect(mensaje()).toBe('Ideas: T-2')
    expect(estado()).toBe('A  notas.md\n M src/lista.ts\n')
  })

  it('con cambios de otro en trabajo.md espera, sin tocar nada, y se guarda cuando los deshace', async () => {
    await escribir(alfa, 'docs/trabajo.md', TRABAJO.replace('pendiente', 'en curso'))
    await pedir()
    await cola.ahora(alfa)
    expect(mensaje()).toBe('inicio')
    expect(estado()).toBe(' M docs/trabajo.md\n')
    expect(cola.pendientes(alfa)).toEqual(['T-2'])
    expect(registro.at(-1)).toContain('docs/trabajo.md tiene además cambios de otro')
    await escribir(alfa, 'docs/trabajo.md', (await leer(alfa)).replace('en curso', 'pendiente'))
    await cola.ahora(alfa)
    expect(mensaje()).toBe('Ideas: T-2')
    expect(estado()).toBe('')
  })

  it('si el otro guarda todo junto, no queda nada que hacer', async () => {
    await escribir(alfa, 'docs/trabajo.md', TRABAJO.replace('pendiente', 'en curso'))
    await pedir()
    git(alfa, 'commit', '-qam', 'del otro')
    await cola.ahora(alfa)
    expect(mensaje()).toBe('del otro')
    expect(cola.pendientes(alfa)).toEqual([])
  })

  it('sin git no hace nada; con un merge a medias espera', async () => {
    const sola = join(raiz, 'Sola')
    await escribir(sola, 'docs/trabajo.md', TRABAJO)
    expect((await guardarIdeas(sola, ['T-1'])).resultado).toBe('sin-git')
    await pedir()
    await writeFile(join(alfa, '.git', 'MERGE_HEAD'), git(alfa, 'rev-parse', 'HEAD'))
    expect((await guardarIdeas(alfa, ['T-2'])).resultado).toBe('esperar')
    await rm(join(alfa, '.git', 'MERGE_HEAD'))
    expect((await guardarIdeas(alfa, ['T-2'])).resultado).toBe('guardado')
  })

  it('reconoce lo propio aunque cambien los finales de línea', () => {
    const con = `${TRABAJO}\n## T-2 — Mía\nEstado: nueva\n`
    expect(soloCambian(TRABAJO, con.replace(/\n/g, '\r\n'), ['T-2'])).toBe(true)
    expect(soloCambian(con, TRABAJO, ['T-2'])).toBe(true)
    expect(soloCambian(TRABAJO, con, ['T-3'])).toBe(false)
    expect(soloCambian('', '# Trabajo\n\n## T-1 — Mía\nEstado: nueva\n', ['T-1'])).toBe(true)
    expect(soloCambian('', TRABAJO, ['T-2'])).toBe(false)
  })
})

describe('cuándo se guarda', () => {
  it('con la carpeta en uso espera; cerrar Iridium en el medio no lo pierde', async () => {
    ocupado = true
    await pedir()
    await cola.subirTodo()
    expect(mensaje()).toBe('inicio')
    cola.cerrar()
    // Al abrir de nuevo, sin que nadie escriba otra cosa.
    ocupado = false
    cola = crearCola()
    await cola.subirTodo()
    expect(mensaje()).toBe('Ideas: T-2')
    expect(await memoriaDeSubida(join(datos, 'ideas-por-guardar.json')).leer()).toEqual({})
  })

  it('lo que se escribe mientras se guarda queda para la vuelta siguiente', async () => {
    let soltar = () => {}
    const vistos: string[][] = []
    const q = new SubidaDeRespuestas(
      {
        subir: async (_r, cs) => {
          vistos.push([...cs])
          if (vistos.length === 1) await new Promise<void>((s) => (soltar = s))
          return { resultado: 'guardado', motivo: null, mensaje: 'x' }
        },
        ocupado: async () => false,
        registrar: () => {},
      },
      600_000,
    )
    q.anotar(alfa, 'T-2')
    const p = q.sinEsperar(alfa)
    await vi.waitFor(() => expect(vistos).toHaveLength(1))
    q.anotar(alfa, 'T-2')
    soltar()
    await p
    expect(q.pendientes(alfa)).toEqual(['T-2'])
    q.cerrar()
  })
})

describe('lo demás que Iridium escribe en las ideas', () => {
  it('anotar, aprobar, rechazar, decir por qué, comentar, escribir y borrar quedan en git', async () => {
    const guardado = async (que: string) => {
      await cola.ahora(alfa)
      expect(estado(), que).toBe('')
      expect(mensaje(), que).toBe('Ideas: T-2')
    }
    const png = { mime: 'image/png', base64: Buffer.from('png').toString('base64') }
    expect((await anotarIdea(lugar(), 'Una idea\nCon su nota', undefined, [png])).tipo).toBe('ok')
    await guardado('anotar')
    expect(delUltimo()).toHaveLength(3)
    const pasos: [string, () => Promise<{ tipo: string }>][] = [
      ['aprobar', () => cambiarEstadoIdea(lugar(), 'T-2', 'pendiente')],
      ['rechazar', () => cambiarEstadoIdea(lugar(), 'T-2', 'descartado')],
      ['motivo', () => motivoDeRechazo(lugar(), 'T-2', 'No hace falta')],
      ['comentar', () => comentarIdea(lugar(), 'T-2', 'Pensarlo')],
      ['escribir', () => guardarIdea(lugar(), 'T-2', 'Una idea\nOtra nota')],
      ['borrar', () => borrarIdea(lugar(), 'T-2')],
    ]
    let commits = 2
    for (const [que, f] of pasos) {
      expect((await f()).tipo, que).toBe('ok')
      await guardado(que)
      expect(git(alfa, 'rev-list', '--count', 'HEAD').trim(), que).toBe(String(++commits))
    }
    expect(existsSync(join(alfa, 'docs/ideas/T-2.md'))).toBe(false)
  })

  it('mover una idea suelta al proyecto la guarda con su nota', async () => {
    const sueltas = join(raiz, 'Ideas')
    await mkdir(sueltas)
    await anotarIdea(lugarDeSueltas(sueltas), 'Suelta\nCon nota')
    expect(await moverIdea(lugarDeSueltas(sueltas), 'T-1', lugar())).toEqual({ tipo: 'ok', codigo: 'T-2' })
    await cola.ahora(alfa)
    expect(delUltimo()).toEqual(['docs/ideas/T-2.md', 'docs/trabajo.md'])
    expect(estado()).toBe('')
  })
})
