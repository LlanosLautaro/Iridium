import { describe, expect, it, vi } from 'vitest'
import { anotarIdea, borrarIdea, comentarIdea, guardarIdea, pegarImagenIdea } from '../src/main/app/ideas'
import { enGit, estado, git, lugar, mensajes, pc, preparar, TRABAJO } from './muestras/ideas-en-git'

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 })
preparar()

// Aparte de `t435-escrituras.test.ts`: cada guardado lanza muchos procesos de git, y juntas pasaban el minuto.
describe('8. lo que se escribe sobre una idea anotada', () => {
  it('comentar, imagen, título y borrar', async () => {
    const png = Buffer.from('png').toString('base64')
    await anotarIdea(lugar(), 'Una idea\nCon su nota', undefined, [{ mime: 'image/png', base64: png }])
    await pc.cola.ahora(pc.alfa)
    const pasos: [string, () => Promise<{ tipo: string }>][] = [
      ['comentar', () => comentarIdea(lugar(), 'T-2', 'Pensarlo')],
      ['imagen', () => pegarImagenIdea(lugar(), 'T-2', 'image/png', png)],
      ['título', () => guardarIdea(lugar(), 'T-2', 'Otro título\nOtra nota')],
      ['borrar', () => borrarIdea(lugar(), 'T-2')],
    ]
    let commits = 2
    for (const [que, f] of pasos) {
      expect((await f()).tipo, que).toBe('ok')
      await pc.cola.ahora(pc.alfa)
      expect(estado(), que).toBe('')
      expect(mensajes(), que).toHaveLength(++commits)
      expect(mensajes()[0], que).toBe('Ideas: T-2')
    }
    expect(git(pc.alfa, 'ls-files', 'docs/ideas')).toBe('')
    expect(enGit()).toBe(TRABAJO)
  })
})
