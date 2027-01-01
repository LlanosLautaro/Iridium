// T-418: si Windows no deja crear un proyecto nuevo, el cuadro dice el motivo sin «Error:» en el medio.
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { crearProyecto } from '../src/main/app/creacion'

const crear = vi.hoisted(() => ({ carpeta: async (_ruta: string): Promise<void> => {} }))
vi.mock('../src/main/infra/raiz', () => ({
  leerNombres: async () => [],
  crearCarpeta: (ruta: string) => crear.carpeta(ruta),
}))

let raiz: string
beforeEach(() => {
  raiz = mkdtempSync(join(tmpdir(), 'iridium-t418-'))
})
afterEach(() => rmSync(raiz, { recursive: true, force: true }))

it('si no se puede crear la carpeta', async () => {
  crear.carpeta = async () => {
    throw Object.assign(new Error('EPERM: operation not permitted'), { code: 'EPERM' })
  }
  expect(await crearProyecto(raiz, 'Alfa')).toEqual({
    ok: false,
    mensaje: 'No se pudo crear la carpeta: EPERM: operation not permitted',
  })
})

it('si no se puede escribir la plantilla', async () => {
  // Un archivo en el lugar de la carpeta: escribir adentro falla de verdad.
  crear.carpeta = async (ruta) => writeFileSync(ruta, '')
  const plantillas = join(__dirname, '../recursos/plugins/iridium/skills/iridium/plantillas')
  const r = await crearProyecto(raiz, 'Alfa', plantillas)
  expect(r).toMatchObject({
    ok: false,
    mensaje: expect.stringContaining('no se pudo escribir la plantilla: E'),
  })
  expect(r).not.toMatchObject({ mensaje: expect.stringContaining('Error:') })
})
