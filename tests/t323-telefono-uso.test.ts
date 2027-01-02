// T-323: el teléfono emulado es uno solo para todos los proyectos de la PC, y dos no se lo pisan (`tools/telefono-uso.ts`).
import { existsSync, readFileSync, utimesSync, writeFileSync } from 'node:fs'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { soltarUso, tomarUso, usar } from '../tools/telefono-uso'

let carpeta: string
let cortes = 0
const cortar = async () => void cortes++
const prendido = async () => true
const apagado = async () => false
const hace = (min: number) => {
  const t = new Date(Date.now() - min * 60_000)
  utimesSync(join(carpeta, 'uso.json'), t, t)
}
const quien = () => JSON.parse(readFileSync(join(carpeta, 'uso.json'), 'utf8')).quien

beforeEach(async () => {
  carpeta = await mkdtemp(join(tmpdir(), 'iridium-telefono-'))
  cortes = 0
})
afterEach(() => rm(carpeta, { recursive: true, force: true }))

describe('de quién es el teléfono emulado', () => {
  it('el que lo toma lo sigue usando, y otro no lo usa, no lo suelta ni lo apaga', async () => {
    await tomarUso(carpeta, 'alfa', apagado, cortar)
    await tomarUso(carpeta, 'alfa', prendido, cortar)
    await expect(tomarUso(carpeta, 'beta', prendido, cortar)).rejects.toThrow('otro proyecto')
    expect(() => usar(carpeta, 'beta')).toThrow('otro proyecto')
    soltarUso(carpeta, 'beta')
    expect(quien()).toBe('alfa')
    expect(cortes).toBe(0)
  })

  it('al soltarlo, lo toma otro', async () => {
    await tomarUso(carpeta, 'alfa', apagado, cortar)
    soltarUso(carpeta, 'alfa')
    expect(existsSync(join(carpeta, 'uso.json'))).toBe(false)
    await tomarUso(carpeta, 'beta', apagado, cortar)
    expect(quien()).toBe('beta')
  })

  it('usarlo corre la hora: uno largo no se da por abandonado', async () => {
    await tomarUso(carpeta, 'alfa', apagado, cortar)
    hace(59)
    usar(carpeta, 'alfa')
    await expect(tomarUso(carpeta, 'beta', prendido, cortar)).rejects.toThrow('hace 0 min')
  })

  it('abandonado: una hora prendido sin usarse, o diez minutos tomado y apagado, pasa al que lo pide', async () => {
    await tomarUso(carpeta, 'alfa', apagado, cortar)
    hace(30)
    await expect(tomarUso(carpeta, 'beta', prendido, cortar)).rejects.toThrow('hace 30 min')
    hace(61)
    await tomarUso(carpeta, 'beta', prendido, cortar).catch(() => {})
    expect(cortes).toBe(1)
    writeFileSync(join(carpeta, 'uso.json'), '{"quien":"alfa"}')
    hace(11)
    await tomarUso(carpeta, 'beta', apagado, cortar)
    expect(quien()).toBe('beta')
  })

  it('prendido sin que nadie lo anotara es de otro, y desde ahí corre su hora', async () => {
    await expect(tomarUso(carpeta, 'alfa', prendido, cortar)).rejects.toThrow('otro proyecto')
    hace(61)
    await tomarUso(carpeta, 'alfa', async () => cortes === 0, cortar)
    expect(quien()).toBe('alfa')
  })
})
