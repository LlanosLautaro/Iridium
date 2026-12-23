// T-327: Windows contesta EPERM al crear el candado de los números si otro pedido lo está borrando en ese momento.
// Antes ese pedido fallaba; ahora espera su turno.
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { darNumero } from '../src/main/infra/numeros'

const falla = vi.hoisted(() => ({ veces: 0, codigo: 'EPERM' }))
vi.mock('node:fs/promises', async (original) => {
  const fs = await original<typeof import('node:fs/promises')>()
  return {
    ...fs,
    writeFile: async (...a: Parameters<typeof fs.writeFile>) => {
      if (String(a[0]).endsWith('.lock') && falla.veces > 0) {
        falla.veces--
        throw Object.assign(new Error(falla.codigo), { code: falla.codigo })
      }
      return fs.writeFile(...a)
    },
  }
})

let raiz: string
beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-t327-'))
  await writeFile(join(raiz, 'nada.txt'), '')
})
afterEach(async () => {
  falla.veces = 0
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 })
})

it('si el candado se está soltando, espera y da el número', async () => {
  Object.assign(falla, { veces: 3, codigo: 'EPERM' })
  expect(await darNumero(join(raiz, 'numeros'), raiz, 'T')).toBe('T-1')
  expect(falla.veces).toBe(0)
})

it('otro error se dice enseguida', async () => {
  Object.assign(falla, { veces: 1, codigo: 'ENOSPC' })
  await expect(darNumero(join(raiz, 'numeros'), raiz, 'T')).rejects.toThrow('ENOSPC')
})
