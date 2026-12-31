import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { cerrarMudados } from '../src/main/app/enlaces-de-ideas'
import {
  anotarIdea,
  borrarIdea,
  cambiarEstadoIdea,
  comentarIdea,
  guardarIdea,
  lugarDeSueltas,
  motivoDeRechazo,
  moverIdea,
  pegarImagenIdea,
} from '../src/main/app/ideas'
import { cambiosEntre, conCambio, mensajeDeIdeas } from '../src/main/core/guardar-ideas'

import {
  delUltimo,
  enGit,
  escribir,
  estado,
  git,
  leer,
  lugar,
  mensajes,
  pc,
  preparar,
  TRABAJO,
} from './muestras/ideas-en-git'

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 })
preparar()

describe('8. todas las escrituras, con su nota y sus imágenes', () => {
  const png = Buffer.from('png').toString('base64')

  it('anotar, aprobar, rechazar, motivo, comentar, imagen, título y borrar', async () => {
    expect(
      await anotarIdea(lugar(), 'Una idea\nCon su nota', undefined, [{ mime: 'image/png', base64: png }]),
    ).toEqual({ tipo: 'ok', codigo: 'T-2' })
    await pc.cola.ahora(pc.alfa)
    expect(delUltimo()).toHaveLength(3)
    expect(estado()).toBe('')
    const pasos: [string, () => Promise<{ tipo: string }>][] = [
      ['aprobar', () => cambiarEstadoIdea(lugar(), 'T-2', 'pendiente')],
      ['rechazar', () => cambiarEstadoIdea(lugar(), 'T-2', 'descartado')],
      ['motivo', () => motivoDeRechazo(lugar(), 'T-2', 'No hace falta')],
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

  it('mover una idea y cerrar los enlaces mudados', async () => {
    const sueltas = join(pc.raiz, 'Ideas')
    await mkdir(sueltas)
    await anotarIdea(lugarDeSueltas(sueltas), 'Suelta\nCon nota')
    expect(await moverIdea(lugarDeSueltas(sueltas), 'T-1', lugar())).toEqual({ tipo: 'ok', codigo: 'T-2' })
    await pc.cola.ahora(pc.alfa)
    expect(delUltimo()).toEqual(['docs/ideas/T-2.md', 'docs/trabajo.md'])

    await escribir(
      pc.alfa,
      'docs/trabajo.md',
      `${await leer()}\n## T-3 — Sitio\nEstado: nueva · Idea: enlace · Enlace: https://a.com\n`,
    )
    git(pc.alfa, 'commit', '-qam', 'un enlace de antes')
    await cerrarMudados(lugar(), ['T-3'])
    await pc.cola.ahora(pc.alfa)
    expect(enGit()).toContain('pasó a Enlaces')
    expect(mensajes()[0]).toBe('Ideas: T-3')
    expect(estado()).toBe('')
  })

  it('anotar y borrar antes de guardar no deja nada', async () => {
    await anotarIdea(lugar(), 'Una idea\nCon nota')
    await borrarIdea(lugar(), 'T-2')
    await pc.cola.ahora(pc.alfa)
    expect(mensajes()).toEqual(['inicio'])
    expect(estado()).toBe('')
    expect(await pc.cola.pendientes(pc.alfa)).toEqual([])
  })
})

describe('el cambio de un T-n sobre otra versión del archivo', () => {
  it('suma lo de Iridium y deja lo demás', () => {
    const [c] = cambiosEntre(
      TRABAJO,
      TRABAJO.replace('nueva', 'pendiente').replace('Texto.', 'Texto.\nComentario.'),
    )
    if (!c) throw new Error('no vio el cambio')
    const otra =
      '# Trabajo\r\n\r\n## T-1 — Título nuevo\r\nEstado: nueva · Idea: IA · Origen: D-1\r\nOtro.\r\n'
    expect(conCambio(otra, c)).toBe(
      '# Trabajo\r\n\r\n## T-1 — Título nuevo\r\nEstado: pendiente · Idea: IA · Origen: D-1\r\nOtro.\r\nComentario.\r\n',
    )
    expect(conCambio('# Trabajo\n', c)).toBeUndefined()
  })

  it('el mensaje lleva solo los códigos (D-082)', () => {
    expect(mensajeDeIdeas(['T-10', 'T-2', 'T-2'])).toBe('Ideas: T-2 y T-10')
  })
})
