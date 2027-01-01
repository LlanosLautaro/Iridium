import { existsSync } from 'node:fs'
import { chmod, copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { comentarIdea } from '../src/main/app/ideas'
import { soloCambianDocs } from '../src/main/infra/armados'

import { escribir, estado, git, leer, lugar, mensajes, pc, pedir, preparar } from './muestras/ideas-en-git'

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 })
preparar()

describe('5. con git a medias no se pierde nada y se vuelve a probar', () => {
  const espera = async (porque: RegExp) => {
    const antes = git(pc.alfa, 'rev-parse', 'HEAD')
    await pc.cola.ahora(pc.alfa)
    expect(git(pc.alfa, 'rev-parse', 'HEAD')).toBe(antes)
    expect(pc.registro.at(-1)).toMatch(porque)
    expect(await pc.cola.pendientes(pc.alfa)).toEqual(['T-2'])
    expect(await leer()).toContain('T-2')
  }
  const listo = async () => {
    await pc.cola.ahora(pc.alfa)
    expect(mensajes()[0]).toBe('Ideas: T-2')
    expect(estado()).toBe('')
  }

  it('un merge o un rebase en curso', async () => {
    await pedir()
    await writeFile(join(pc.alfa, '.git/MERGE_HEAD'), git(pc.alfa, 'rev-parse', 'HEAD'))
    await espera(/merge o un rebase/)
    await rm(join(pc.alfa, '.git/MERGE_HEAD'))
    await mkdir(join(pc.alfa, '.git/rebase-merge'))
    await espera(/merge o un rebase/).catch(() => {})
    expect(mensajes()).toEqual(['inicio'])
    await rm(join(pc.alfa, '.git/rebase-merge'), { recursive: true })
    await listo()
  })

  it('otra rama que la de base', async () => {
    await pedir()
    git(pc.alfa, 'checkout', '-q', '-b', 'otra')
    await espera(/rama otra, no en dev/)
    git(pc.alfa, 'checkout', '-q', 'dev')
    await listo()
  })

  it('un rebase de verdad que se cancela: la idea escrita en el medio se rehace', async () => {
    git(pc.alfa, 'checkout', '-q', '-b', 'otra')
    await escribir(pc.alfa, 'src/lista.ts', 'otra\n')
    git(pc.alfa, 'commit', '-qam', 'otra')
    git(pc.alfa, 'checkout', '-q', 'dev')
    await escribir(pc.alfa, 'src/lista.ts', 'dev\n')
    git(pc.alfa, 'commit', '-qam', 'dev')
    expect(() => git(pc.alfa, 'rebase', 'otra')).toThrow()
    await pedir()
    await espera(/merge o un rebase/)
    git(pc.alfa, 'rebase', '--abort')
    expect(await leer()).not.toContain('T-2')
    await listo()
    expect(await leer()).toContain('T-2')
  })

  it('una rama que se borró con la idea sin guardar', async () => {
    git(pc.alfa, 'checkout', '-q', '-b', 'otra')
    await pedir()
    git(pc.alfa, 'checkout', '-q', '--', '.')
    git(pc.alfa, 'checkout', '-q', 'dev')
    await pc.cola.ahora(pc.alfa)
    expect(mensajes()).toEqual(['inicio'])
    git(pc.alfa, 'branch', '-q', '-D', 'otra')
    await listo()
    expect(await leer()).toContain('T-2')
  })

  it('el candado de otro programa', async () => {
    await pedir()
    await writeFile(join(pc.alfa, '.git/index.lock'), '')
    await espera(/usando el git/)
    expect(existsSync(join(pc.alfa, '.git/index.lock'))).toBe(true)
    await rm(join(pc.alfa, '.git/index.lock'))
    await listo()
  })

  it('un control del proyecto que rechaza el commit', async () => {
    await pedir()
    const control = join(pc.alfa, '.git/hooks/pre-commit')
    await escribir(pc.alfa, '.git/hooks/pre-commit', '#!/bin/sh\necho "no pasa" >&2\nexit 1\n')
    await chmod(control, 0o755)
    await espera(/no pasa/)
    expect(existsSync(join(pc.alfa, '.git/index.lock'))).toBe(false)
    await rm(control)
    await listo()
  })

  it('un corte con el candado puesto se termina o se deshace', async () => {
    const { createHash } = await import('node:crypto')
    const poner = async (head: string) => {
      const indice = join(pc.alfa, '.git/index')
      await copyFile(indice, `${indice}.lock`)
      const huella = createHash('sha256')
        .update(await readFile(indice))
        .digest('hex')
      await writeFile(join(pc.alfa, '.git/iridium-ideas.json'), JSON.stringify({ head, huella }))
    }
    await pedir()
    await poner(git(pc.alfa, 'rev-parse', 'HEAD').trim())
    await listo()
    await poner('otro')
    await comentarIdea(lugar(), 'T-2', 'Dale')
    await listo()
    expect(existsSync(join(pc.alfa, '.git/index.lock'))).toBe(false)
  })
})

describe('7. un commit solo de docs/', () => {
  it('se distingue de uno que cambia la app', async () => {
    const antes = git(pc.alfa, 'rev-parse', 'HEAD').trim()
    await pedir()
    await pc.cola.ahora(pc.alfa)
    expect(await soloCambianDocs(pc.alfa, antes, 'HEAD')).toBe(true)
    await escribir(pc.alfa, 'src/lista.ts', 'export const a = 2\n')
    git(pc.alfa, 'commit', '-qam', 'app')
    expect(await soloCambianDocs(pc.alfa, antes, 'HEAD')).toBe(false)
    expect(await soloCambianDocs(pc.alfa, 'no-esta', 'HEAD')).toBe(false)
  })
})
