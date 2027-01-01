import { existsSync } from 'node:fs'
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { anotarIdea, borrarIdea, cambiarEstadoIdea, comentarIdea } from '../src/main/app/ideas'

import {
  crearCola,
  delUltimo,
  enGit,
  escribir,
  estado,
  git,
  leer,
  libro,
  lugar,
  mensajes,
  pc,
  pedir,
  preparar,
  reabrir,
  TRABAJO,
  veces,
} from './muestras/ideas-en-git'

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 })
preparar()

describe('1. lo escrito y sin guardar se anota en disco', () => {
  it('si Iridium se cierra, al reabrir se completa una sola vez', async () => {
    pc.ocupado = true
    await pedir()
    await pc.cola.guardarTodo()
    expect(mensajes()).toEqual(['inicio'])
    expect(await readFile(libro(), 'utf8')).toContain('T-2')
    pc.ocupado = false
    reabrir()
    await pc.cola.guardarTodo()
    expect(mensajes()).toEqual(['Ideas: T-2', 'inicio'])
    expect(estado()).toBe('')
    expect(JSON.parse(await readFile(libro(), 'utf8'))).toEqual({})
  })

  it('si se cortó entre anotarlo y escribirlo, o después del commit, no se pierde ni se repite', async () => {
    await pedir()
    const anotado = await readFile(libro(), 'utf8')
    pc.cola.cerrar()
    git(pc.alfa, 'checkout', '--', 'docs/trabajo.md')
    pc.cola = crearCola()
    await pc.cola.ahora(pc.alfa)
    expect(veces(await leer(), 'T-2')).toBe(1)
    // El commit se hizo y no se llegó a borrar lo anotado; después otro lo pasó a en curso.
    pc.cola.cerrar()
    await escribir(
      pc.alfa,
      'docs/trabajo.md',
      (await leer()).replace('nueva · Idea: pedido', 'en curso · Idea: pedido'),
    )
    git(pc.alfa, 'commit', '-qam', 'en curso')
    await writeFile(libro(), anotado)
    pc.cola = crearCola()
    await pc.cola.ahora(pc.alfa)
    expect(mensajes()[0]).toBe('en curso')
    expect(await leer()).toContain('en curso · Idea: pedido')
    expect(veces(await leer(), 'T-2')).toBe(1)
    expect(await pc.cola.pendientes(pc.alfa)).toEqual([])
  })

  it('si otro descarta sus cambios y se lleva lo de Iridium, se rehace, con su nota', async () => {
    await anotarIdea(lugar(), 'Una idea\nCon su nota')
    await comentarIdea(lugar(), 'T-1', 'Pensarlo')
    git(pc.alfa, 'checkout', '--', '.')
    git(pc.alfa, 'clean', '-fdq')
    expect(existsSync(join(pc.alfa, 'docs/ideas/T-2.md'))).toBe(false)
    await pc.cola.ahora(pc.alfa)
    expect(await leer()).toContain('## T-2 — Una idea')
    expect(await leer()).toMatch(/Comentario el .*: Pensarlo/)
    expect(await readFile(join(pc.alfa, 'docs/ideas/T-2.md'), 'utf8')).toBe('Con su nota\n')
    expect(delUltimo()).toEqual(['docs/ideas/T-2.md', 'docs/trabajo.md'])
    expect(estado()).toBe('')
  })
})

describe('4. lo que encontró el evaluador', () => {
  it('una idea anotada después de que otro descartó la anterior: no queda un cambio de orden suelto', async () => {
    await anotarIdea({ ...lugar(), numerar: async () => 'T-2' }, 'Primera')
    git(pc.alfa, 'checkout', '--', '.')
    await anotarIdea({ ...lugar(), numerar: async () => 'T-3' }, 'Segunda')
    await pc.cola.ahora(pc.alfa)
    for (const c of ['T-2', 'T-3']) expect(veces(enGit(), c)).toBe(1)
    expect(await leer()).toBe(enGit())
    expect(estado()).toBe('')
  })

  it('si el proyecto deja docs fuera de git, no lo guarda ahí', async () => {
    git(pc.alfa, 'rm', '-rq', '--cached', 'docs')
    await escribir(pc.alfa, '.gitignore', 'docs/\n')
    git(pc.alfa, 'add', '-A')
    git(pc.alfa, 'commit', '-qm', 'docs afuera')
    await anotarIdea(lugar(), 'Privada\nCon su nota')
    await pc.cola.ahora(pc.alfa)
    expect(mensajes()[0]).toBe('docs afuera')
    expect(git(pc.alfa, 'ls-files', 'docs')).toBe('')
    expect(await pc.cola.pendientes(pc.alfa)).toEqual([])
    expect(await leer()).toContain('Privada')
  })

  it('si se cierra entre escribir la nota y anotarla, al reabrir va con su idea', async () => {
    const l = lugar()
    const registro = l.registro as NonNullable<typeof l.registro>
    const escrita = new Promise<void>((lista) => {
      void anotarIdea(
        { ...l, registro: { ...registro, notas: () => new Promise(() => lista()) } },
        'Una idea\nCon su nota',
      )
    })
    await escrita
    reabrir()
    await pc.cola.ahora(pc.alfa)
    expect(delUltimo()).toEqual(['docs/ideas/T-2.md', 'docs/trabajo.md'])
    expect(estado()).toBe('')
  })
})

describe('11. otro trabajo llega con el mismo número antes de guardar', () => {
  const llegaOtro = async () => {
    git(pc.alfa, 'checkout', '--', '.')
    await escribir(pc.alfa, 'docs/trabajo.md', `${TRABAJO}\n## T-2 — De la otra PC\nEstado: nueva\n`)
    git(pc.alfa, 'commit', '-qm', 'de la otra PC', 'docs/trabajo.md')
  }

  it('la idea toma otro número, con su nota y su imagen, y lo del otro sigue igual', async () => {
    const imagen = { mime: 'image/png', base64: 'iVBORw0KGgo=' }
    await anotarIdea(lugar(), 'La mía\nCon su nota', new Date(), [imagen])
    await cambiarEstadoIdea(lugar(), 'T-2', 'pendiente')
    await llegaOtro()
    await pc.cola.ahora(pc.alfa)
    expect(enGit()).toMatch(/## T-2 — De la otra PC\nEstado: nueva\n\n## T-3 — La mía\nEstado: pendiente/)
    expect(await leer()).toBe(enGit())
    const nota = enGit('docs/ideas/T-3.md')
    expect(nota).toContain('Con su nota')
    expect(nota).toMatch(/T-3\/.*png/)
    expect(nota).not.toContain('T-2/')
    expect(git(pc.alfa, 'ls-files', 'docs/ideas').trim().split(/\r?\n/)).toHaveLength(2)
    expect(existsSync(join(pc.alfa, 'docs/ideas/T-2.md'))).toBe(false)
    expect(mensajes()[0]).toBe('Ideas: T-3')
    expect(estado()).toBe('')
    expect(await pc.cola.pendientes(pc.alfa)).toEqual([])
  })

  it('otro lo escribe en la carpeta y no lo guarda: la idea vuelve con otro número', async () => {
    await anotarIdea(lugar(), 'La mía\nCon su nota')
    git(pc.alfa, 'checkout', '--', '.')
    const ajeno = `${TRABAJO}\n## T-2 — De otra IA\nEstado: nueva\n`
    await escribir(pc.alfa, 'docs/trabajo.md', ajeno)
    await pc.cola.ahora(pc.alfa)
    expect(enGit()).toContain('## T-3 — La mía')
    expect(enGit()).not.toContain('T-2')
    expect(await leer()).toContain(ajeno.trim())
    expect(await leer()).toContain('## T-3 — La mía')
    expect(delUltimo()).toEqual(['docs/ideas/T-3.md', 'docs/trabajo.md'])
    expect(estado()).toBe(' M docs/trabajo.md\n')
  })

  it('si otro le cambia el título y la guarda, no se repite', async () => {
    const retitular = async (codigo: string, titulo: string) => {
      const t = (await leer()).replace(new RegExp(`## ${codigo} — .*`), `## ${codigo} — ${titulo}`)
      await escribir(pc.alfa, 'docs/trabajo.md', t)
      git(pc.alfa, 'add', '-A')
      git(pc.alfa, 'commit', '-qm', `cambia ${codigo}`)
      await pc.cola.ahora(pc.alfa)
      expect(mensajes()[0]).toBe(`cambia ${codigo}`)
      expect(await leer()).toBe(t)
      expect(estado()).toBe('')
      expect(await pc.cola.pendientes(pc.alfa)).toEqual([])
    }
    // Por las palabras que comparte, por su nota y por su texto.
    await anotarIdea({ ...lugar(), numerar: async () => 'T-2' }, 'Poner filtros')
    await retitular('T-2', 'Filtros en la lista')
    await anotarIdea({ ...lugar(), numerar: async () => 'T-3' }, 'Poner filtros\nCon su nota')
    await retitular('T-3', 'Buscar mejor')
    await pedir('T-4')
    await retitular('T-4', 'Buscar mejor')
  })

  it('si la idea ya se había borrado, no se borra la del otro', async () => {
    await anotarIdea(lugar(), 'La mía')
    await borrarIdea(lugar(), 'T-2')
    await llegaOtro()
    await pc.cola.ahora(pc.alfa)
    expect(mensajes()[0]).toBe('de la otra PC')
    expect(await leer()).toContain('De la otra PC')
    expect(await pc.cola.pendientes(pc.alfa)).toEqual([])
  })
})

describe('2. el commit lleva solo lo que escribió Iridium', () => {
  it('lo ajeno del mismo archivo, preparado o no, sigue igual', async () => {
    const preparado = TRABAJO.replace('Texto.', 'Texto preparado.')
    await escribir(pc.alfa, 'docs/trabajo.md', preparado)
    git(pc.alfa, 'add', 'docs/trabajo.md')
    await escribir(pc.alfa, 'docs/trabajo.md', `${preparado}\n## T-5 — De otro\nEstado: pendiente\n`)
    await escribir(pc.alfa, 'src/lista.ts', 'export const a = 2\n')
    await pedir('T-6')
    const disco = await leer()
    await pc.cola.ahora(pc.alfa)
    expect(delUltimo()).toEqual(['docs/trabajo.md'])
    expect(enGit()).toContain('## T-6 — Falta algo')
    expect(enGit()).not.toMatch(/T-5|preparado/)
    expect(enGit('docs/trabajo.md', ':')).toMatch(/Texto preparado\.[\s\S]*## T-6/)
    expect(enGit('docs/trabajo.md', ':')).not.toContain('T-5')
    expect(await leer()).toBe(disco)
    expect(estado()).toBe('MM docs/trabajo.md\n M src/lista.ts\n')
    // Y el otro guarda lo suyo como siempre, sin repetir nada.
    git(pc.alfa, 'commit', '-qam', 'del otro')
    expect(enGit()).toBe(disco)
  })

  it('aprobar una idea que otro está cambiando lleva solo el estado', async () => {
    await escribir(pc.alfa, 'docs/trabajo.md', TRABAJO.replace('Texto.', 'Texto a medias.'))
    await cambiarEstadoIdea(lugar(), 'T-1', 'pendiente')
    await pc.cola.ahora(pc.alfa)
    expect(enGit()).toBe(TRABAJO.replace('Estado: nueva', 'Estado: pendiente'))
    expect(await leer()).toContain('Texto a medias.')
    expect(estado()).toBe(' M docs/trabajo.md\n')
  })

  it('lo escrito sobre un T-n que otro no guardó espera a que lo guarde, sin frenar lo demás', async () => {
    await escribir(pc.alfa, 'docs/trabajo.md', `${TRABAJO}\n## T-5 — De otro\nEstado: nueva · Idea: IA\n`)
    await comentarIdea(lugar(), 'T-5', 'Sí')
    await pedir('T-6')
    await pc.cola.ahora(pc.alfa)
    expect(enGit()).toContain('T-6')
    expect(enGit()).not.toContain('T-5')
    expect(await pc.cola.pendientes(pc.alfa)).toEqual(['T-5'])
    git(pc.alfa, 'commit', '-qam', 'del otro')
    await pc.cola.ahora(pc.alfa)
    expect(await pc.cola.pendientes(pc.alfa)).toEqual([])
    expect(estado()).toBe('')
  })

  it('con finales de línea de Windows en la carpeta, git no ve nada más cambiado', async () => {
    git(pc.alfa, 'config', 'core.autocrlf', 'true')
    await escribir(pc.alfa, 'docs/trabajo.md', TRABAJO.replace(/\n/g, '\r\n'))
    await pedir()
    await pc.cola.ahora(pc.alfa)
    expect(estado()).toBe('')
    expect(enGit()).not.toContain('\r')
    expect(git(pc.alfa, 'show', '--numstat', '--format=', 'HEAD').trim()).toMatch(/^4\t0\t/)
  })
})
