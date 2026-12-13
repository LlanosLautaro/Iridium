// R-201: en la Bandeja, la señal del tipo de cada pregunta lleva su color (decisión, prueba, tarea, consulta, formulario),
// con los tokens `--tipo-…` del design system y su pieza en `piezas.css`.
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { TIPOS_PREGUNTA } from '../src/main/core/pendientes'
import { claseDelTipo } from '../src/renderer/secciones/pendientes/Pendiente'

describe('el color del tipo de una pregunta (R-201)', () => {
  const tokens = readFileSync('docs/diseno/tokens.css', 'utf8')
  const piezas = readFileSync('src/renderer/estilos/piezas.css', 'utf8')
  it('cada tipo tiene su clase, su token y su regla', () => {
    expect(claseDelTipo('decisión')).toBe('tipo-decision')
    for (const t of TIPOS_PREGUNTA) {
      const clase = claseDelTipo(t)
      expect(tokens).toContain(`--${clase}:`)
      expect(piezas).toContain(`.senal.${clase} { color: var(--${clase}); }`)
    }
  })
})
