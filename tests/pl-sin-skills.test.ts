// Frente Biblioteca (T-146, D-211, D-219): el framework no depende de skills de diseño de afuera y el design system
// vive solo en docs/diseno/. Ninguna guía manda a usar impeccable ni a escribir DESIGN.md o PRODUCT.md como fuente;
// lo único que la nombra es la atribución del repaso de las maquetas (D-113: lo de afuera, en nuestras palabras).
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'

const MARCO = join('recursos', 'plugins', 'iridium', 'skills', 'iridium')

function archivos(dir: string): string[] {
  return readdirSync(dir).flatMap((a) => {
    const ruta = join(dir, a)
    return statSync(ruta).isDirectory() ? archivos(ruta) : ruta.endsWith('.md') ? [ruta] : []
  })
}

describe('el framework sin skills de diseño de afuera', () => {
  const md = archivos(MARCO)

  it('ya no tiene la guía de integraciones ni la cita', () => {
    expect(readdirSync(join(MARCO, 'referencias'))).not.toContain('integraciones.md')
    for (const a of md) expect(readFileSync(a, 'utf8'), relative(MARCO, a)).not.toContain('integraciones.md')
  })

  it('solo nombra la skill impeccable en la atribución del repaso de las maquetas', () => {
    const lineas = md.flatMap((a) =>
      readFileSync(a, 'utf8')
        .split(/\r?\n/)
        .filter((l) => /(?<!\.)impeccable/i.test(l)) // `.impeccable/` es la carpeta que se quita
        .map((l) => `${relative(MARCO, a).replace(/\\/g, '/')}: ${l}`),
    )
    const atribuciones = lineas.filter((l) => l.startsWith('referencias/06-ui.md: > Este repaso adapta'))
    // La novedad que avisó del cambio la nombra para decir qué se quita.
    const novedad = lineas.filter((l) => l.startsWith('novedades.md: ') && l.includes('se quita'))
    expect(atribuciones).toHaveLength(1)
    expect(lineas.filter((l) => !atribuciones.includes(l) && !novedad.includes(l))).toEqual([])
  })

  it('ninguna guía pone DESIGN.md o PRODUCT.md como fuente', () => {
    for (const a of md) {
      const texto = readFileSync(a, 'utf8')
      expect(texto, relative(MARCO, a)).not.toMatch(/`DESIGN\.md`[^.\n]*\bfuente\b/)
      expect(texto, relative(MARCO, a)).not.toMatch(/enlaza a `DESIGN\.md`/)
    }
  })

  it('la novedad avisa a los proyectos que todavía tienen esos archivos', () => {
    const novedades = readFileSync(join(MARCO, 'novedades.md'), 'utf8')
    expect(novedades).toContain(
      '## 2026-11-28 — El design system vive solo en docs/diseno, sin skills de afuera',
    )
    expect(novedades).toContain('Solo si: DESIGN.md · PRODUCT.md · .impeccable')
  })
})
