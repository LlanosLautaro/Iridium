// T-182 — Lo que la sección Tienda recibe (`compartido/tienda.ts`, `app/tienda.ts` › leerTiendaVista y leerFichaVista)
// y la Tienda de muestra de las pruebas con la app abierta (`infra/tienda-muestra.ts`): el orden de la lista, si está
// instalada, la línea de la versión, lo recordado sin internet y la ficha sin versión. Sin pedidos afuera.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import {
  diaEnPalabras,
  inicialDe,
  lineaDeVersion,
  pieDeLaTienda,
  tamanoEnPalabras,
} from '../../src/compartido/tienda'
import { leerFichaVista, leerTiendaVista } from '../../src/main/app/tienda'
import { LectorTienda } from '../../src/main/infra/tienda'
import { pedirDeMuestra, REPO_MUESTRA } from '../../src/main/infra/tienda-muestra'
import { armarTiendaMuestra } from '../muestras/tienda'

const carpetas: string[] = []
afterEach(async () => {
  for (const c of carpetas.splice(0)) await rm(c, { recursive: true, force: true, maxRetries: 5 })
})
async function armar() {
  const base = await mkdtemp(join(tmpdir(), 'iridium-seccion-tienda-'))
  carpetas.push(base)
  const muestra = join(base, 'muestra')
  await armarTiendaMuestra(muestra)
  const local = join(base, 'local')
  const lector = new LectorTienda(join(base, 'datos', 'tienda'), REPO_MUESTRA, pedirDeMuestra(muestra))
  return { base, muestra, local, lector }
}

describe('la lista de la Tienda', () => {
  it('la última publicada primero, con su ícono y si está instalada', async () => {
    const { local, lector } = await armar()
    await mkdir(join(local, 'Programs', 'Alfa'), { recursive: true })
    await writeFile(join(local, 'Programs', 'Alfa', 'Alfa.exe'), '')
    const l = await leerTiendaVista(lector, local)
    expect(l.tipo).toBe('ok')
    if (l.tipo !== 'ok') return
    expect(l.apps.map((a) => a.id)).toEqual(['beta', 'alfa'])
    expect(l.apps[1]).toMatchObject({ nombre: 'Alfa', icono: 'icono.svg', estado: 'instalada' })
    expect(l.apps[0]).toMatchObject({ icono: null, estado: null })
    expect(l.origen).toBe('internet')
    expect(pieDeLaTienda(l, new Date())).toBeNull()
  })

  it('sin internet muestra lo recordado y lo dice; sin recordado, el error', async () => {
    const { muestra, local, lector, base } = await armar()
    await leerTiendaVista(lector, local)
    await writeFile(join(muestra, 'sin-internet'), '')
    const l = await leerTiendaVista(lector, local)
    expect(l).toMatchObject({ tipo: 'ok', origen: 'recordado', motivo: 'sin internet' })
    if (l.tipo === 'ok')
      expect(pieDeLaTienda(l, new Date())).toMatch(/^Sin internet: lo que viste el \d+ de \p{L}+$/u)
    const otro = new LectorTienda(join(base, 'otra'), REPO_MUESTRA, pedirDeMuestra(muestra))
    expect(await leerTiendaVista(otro, local)).toEqual({
      tipo: 'error',
      motivo: 'No se pudo ver la Tienda: sin internet',
    })
  })
})

describe('la ficha de una app', () => {
  it('trae la ficha entera con su versión, y la línea dice versión, día, tamaño y quién la publica', async () => {
    const { local, lector } = await armar()
    await leerTiendaVista(lector, local)
    const f = await leerFichaVista(lector, 'alfa', local)
    expect(f.tipo).toBe('ok')
    if (f.tipo !== 'ok') return
    expect(f.capturas).toEqual(['captura-1.png', 'captura-2.png', 'captura-3.png'])
    expect(f.instalada).toBe(false)
    expect(lineaDeVersion(f, new Date(2026, 11, 7))).toBe(
      'Versión 1.3.0 · 2 de diciembre · 84 MB · la publica muestra',
    )
  })

  it('sin versiones publicadas la ficha se ve igual, con el motivo', async () => {
    const { local, lector } = await armar()
    const f = await leerFichaVista(lector, 'beta', local)
    expect(f).toMatchObject({ tipo: 'ok', version: null, motivoVersion: 'GitHub respondió 404' })
    if (f.tipo === 'ok') expect(lineaDeVersion(f, new Date())).toBe('la publica muestra')
  })

  it('una app que no está en el catálogo es un error, no una excepción', async () => {
    const { local, lector } = await armar()
    expect((await leerFichaVista(lector, 'gamma', local)).tipo).toBe('error')
  })

  it('las imágenes salen de la muestra y quedan en los datos', async () => {
    const { lector } = await armar()
    expect(await lector.imagen('alfa', 'icono.svg')).toMatch(/imagenes[\\/]alfa[\\/]icono\.svg$/)
    expect(await lector.imagen('alfa', 'captura-2.png')).toMatch(/captura-2\.png$/)
  })
})

describe('los textos', () => {
  it('el día, el tamaño y la inicial', () => {
    const hoy = new Date(2026, 11, 7)
    expect(diaEnPalabras('2026-12-05', hoy)).toBe('5 de diciembre')
    expect(diaEnPalabras('2025-03-01', hoy)).toBe('1 de marzo de 2025')
    expect(diaEnPalabras('cualquiera', hoy)).toBe('')
    expect(tamanoEnPalabras(88080384)).toBe('84 MB')
    expect(tamanoEnPalabras(2000)).toBe('2 KB')
    expect(tamanoEnPalabras(1.5 * 1024 ** 3)).toBe('1,5 GB')
    expect(inicialDe(' ñandú')).toBe('Ñ')
  })
})
