// R-195: la tarjeta decía «2 avanzando solas» y la pestaña del proyecto no mostraba nada: las IA de las copias en
// paralelo no contaban en la pestaña.
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import type { FichaSesion } from '../../src/compartido/puente'
import { EstadoPestana } from '../../src/renderer/marco/Marco'

const SIN = { sinResponder: 0, frenan: 0 }
const copia = (frente: string, avance: string | null): FichaSesion => ({
  ruta: `C:/copias/${frente}`,
  estado: 'trabajando',
  preguntas: [],
  motivo: null,
  avance,
  frente,
  deProyecto: 'C:/P/Alfa',
})

const texto = (ficha: FichaSesion | null, copias: FichaSesion[], preguntas = SIN) =>
  renderToStaticMarkup(createElement(EstadoPestana, { ficha, copias, preguntas }))

describe('la pestaña cuenta las copias en paralelo (R-195)', () => {
  it('con dos pasos del avance en copias, dice «2 trabajando» y cuál es cuál al pasar el mouse', () => {
    const t = texto(null, [copia('demo', 'Borrar desde la tarjeta'), copia('preguntas', 'La pregunta clara')])
    expect(t).toContain('2 trabajando')
    expect(t).toContain('Avanzando sola: Borrar desde la tarjeta (en paralelo: demo)')
    expect(t).toContain('senal verde')
  })

  it('con una sola copia trabajando, «Trabajando», aunque haya preguntas sin responder', () => {
    const t = texto(null, [copia('demo', null)], { sinResponder: 3, frenan: 1 })
    expect(t).toContain('Trabajando')
    expect(t).not.toContain('2 trabajando')
  })

  it('con solo un programa que corre, «Esperando»; con otra IA escribiendo, «Trabajando» (T-391)', () => {
    const programa = { ...copia('demo', 'Compilar'), programa: 'pnpm test' }
    const t = texto(null, [programa])
    expect(t).toContain('Esperando')
    expect(t).toContain('Espera que termine un programa: pnpm test (en paralelo: demo)')
    expect(t).not.toContain('senal verde')
    const conOtra = texto(null, [programa, copia('preguntas', null)])
    expect(conOtra).toContain('Trabajando')
    expect(conOtra).not.toContain('2 trabajando')
  })

  it('con una copia que espera lo que dejó de fondo, «Esperando»; con otra IA escribiendo, «Trabajando» (T-395)', () => {
    const quieta: FichaSesion = { ...copia('demo', null), estado: 'terminada', fondo: ['Pruebas'] }
    const terminada: FichaSesion = { ...quieta, ruta: 'C:/P/Alfa', fondo: [] }
    const t = texto(terminada, [quieta])
    expect(t).toContain('Esperando')
    expect(t).toContain('Espera lo que dejó de fondo · Pruebas (en paralelo: demo)')
    expect(t).not.toContain('Terminada')
    const conOtra = texto(terminada, [quieta, copia('preguntas', null)])
    expect(conOtra).toContain('Trabajando')
    expect(conOtra).not.toContain('Esperando')
  })

  it('esperar manda sobre el turno terminado y las preguntas, como en las pestañas del chat (R-247)', () => {
    const propia: FichaSesion = { ...copia('demo', null), estado: 'terminada', fondo: ['Pruebas'] }
    for (const [ficha, copias] of [
      [propia, []],
      [{ ...propia, fondo: [] }, [{ ...copia('demo', null), programa: 'pnpm test' }]],
    ] as [FichaSesion, FichaSesion[]][]) {
      const t = texto(ficha, copias, { sinResponder: 3, frenan: 1 })
      expect(t).toContain('Esperando')
      expect(t).not.toContain('Terminada')
    }
  })

  it('sin copias, como antes: la cuenta de la Bandeja', () => {
    expect(texto(null, [], { sinResponder: 2, frenan: 0 })).not.toContain('Trabajando')
  })
})
