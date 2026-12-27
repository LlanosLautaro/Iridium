// TP-I2 (frente Tipos de proyecto, D-212 a D-214, D-218): el framework dice dónde se lee el tipo y cómo recorre los
// hitos 1, 2, 9 y 10 una herramienta personal. Si una sección se pierde, la IA de un proyecto deja de verla.
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { HITOS_QUE_CAMBIAN, TIPOS_PROYECTO } from '../src/compartido/tipos-proyecto'

const MARCO = join(__dirname, '..', 'recursos', 'plugins', 'iridium', 'skills', 'iridium')
const leer = (rel: string) => readFile(join(MARCO, rel), 'utf8')

const REFERENCIA: Record<number, string> = {
  1: 'referencias/01-exploracion.md',
  2: 'referencias/02-definicion.md',
  9: 'referencias/09-lanzamiento.md',
  10: 'referencias/10-operacion.md',
}

describe('el tipo en el framework', () => {
  it('SKILL.md manda al método de cada tipo; el formato de la ficha muestra el campo y app.md lo explica', async () => {
    const skill = await leer('SKILL.md')
    expect(await leer('formatos/ficha.md')).toContain('"tipo": "herramienta"')
    const app = await leer('referencias/app.md')
    expect(app).toContain('## El tipo del proyecto')
    expect(app).toContain('Ponerla en uso')
    // Los valores que nombra son los que Iridium acepta.
    for (const tipo of TIPOS_PROYECTO.filter((t) => t !== 'app')) expect(skill).toContain(`\`${tipo}\``)
  })

  it('cada hito que cambia tiene su sección «En una herramienta personal»', async () => {
    for (const hito of HITOS_QUE_CAMBIAN) {
      const texto = await leer(REFERENCIA[hito] ?? '')
      expect(texto, REFERENCIA[hito]).toMatch(/^## En una herramienta personal/m)
    }
  })

  it('el hito 9 de una herramienta trae su portón sin versión ni CHANGELOG', async () => {
    const texto = await leer(REFERENCIA[9] ?? '')
    const seccion = (texto.split('## En una herramienta personal')[1] ?? '').split('\n## ')[0] ?? ''
    expect(seccion).toContain('Ponerla en uso')
    expect(seccion.match(/^- \[ \]/gm)?.length).toBe(5)
  })

  it('la referencia de la ficha explica el tipo', async () => {
    expect(await leer('referencias/ficha.md')).toMatch(/^## El tipo/m)
  })
})
