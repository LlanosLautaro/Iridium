// R-195: la tarjeta decía «2 avanzando solas» y la pestaña del proyecto no mostraba nada: las IA de las copias en
// paralelo no contaban en la pestaña.
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import type { ProgramaEnMarcha } from '../../src/compartido/avanzando'
import type { TurnoEsperado } from '../../src/compartido/encargos-vista'
import { delProyecto, iasEnMarcha } from '../../src/compartido/estado-ia'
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

const programa: ProgramaEnMarcha = {
  proyecto: 'C:/P/Alfa',
  copia: 'C:/copias/demo',
  frente: 'demo',
  titulo: 'Compilar',
  orden: 'pnpm test',
  sigue: true,
  turno: 'pruebas',
  desde: Date.now() - 6 * 60_000,
}
const enFila = (frente: string, lugar: number): TurnoEsperado => ({
  proyecto: 'C:/P/Alfa',
  copia: `C:/copias/${frente}`,
  frente,
  recurso: 'pruebas',
  lugar,
  espera: 'Espera las pruebas',
})

const texto = (
  ficha: FichaSesion | null,
  copias: FichaSesion[],
  preguntas = SIN,
  programas: ProgramaEnMarcha[] = [],
  turnos: TurnoEsperado[] = [],
) =>
  renderToStaticMarkup(
    createElement(EstadoPestana, {
      ficha,
      ias: delProyecto(iasEnMarcha([...(ficha ? [ficha] : []), ...copias], programas, turnos), 'C:/P/Alfa'),
      preguntas,
    }),
  )

describe('la pestaña cuenta las copias en paralelo (R-195)', () => {
  it('con dos pasos del avance en copias, dice «2 trabajando» y cuál es cuál al pasar el mouse', () => {
    const t = texto(null, [copia('demo', 'Borrar desde la tarjeta'), copia('preguntas', 'La pregunta clara')])
    expect(t).toContain('2 trabajando')
    expect(t).toContain('Demo: avanza sola, Borrar desde la tarjeta')
    expect(t).toContain('senal verde')
  })

  it('con una sola copia trabajando, «Trabajando», aunque haya preguntas sin responder', () => {
    const t = texto(null, [copia('demo', null)], { sinResponder: 3, frenan: 1 })
    expect(t).toContain('Trabajando')
    expect(t).not.toContain('2 trabajando')
  })

  it('con solo un programa, la consola quieta y sus minutos; con otra IA encendida, la ruedita (T-440)', () => {
    const t = texto(null, [], SIN, [programa])
    expect(t).toContain('Corren sus pruebas · 6 min')
    expect(t).toContain('Demo: corren sus pruebas hace 6 min')
    expect(t).not.toMatch(/gira|senal verde|Trabajando/)
    const conOtra = texto(null, [copia('preguntas', null)], SIN, [programa])
    expect(conOtra).toContain('Trabajando')
    expect(conOtra).toMatch(/gira/)
  })

  it('con solo fila, el reloj quieto y cuántos (T-440)', () => {
    const t = texto(null, [], { sinResponder: 3, frenan: 1 }, [], [enFila('b', 2), enFila('a', 1)])
    expect(t).toContain('2 en la fila')
    expect(t).toContain('Nadie trabaja: 2 en la fila')
    expect(t).not.toMatch(/gira|senal verde|Trabajando/)
  })

  it('lo que corre manda sobre el turno terminado y las preguntas, como en las pestañas del chat (R-247)', () => {
    const quieta: FichaSesion = { ...copia('demo', null), estado: 'terminada', fondo: ['Pruebas'] }
    const t = texto(quieta, [], { sinResponder: 3, frenan: 1 })
    expect(t).toContain('Corre lo que dejó de fondo')
    expect(t).not.toMatch(/Terminada|gira/)
    const conOtra = texto(null, [quieta, copia('preguntas', null)])
    expect(conOtra).toContain('Trabajando')
  })

  it('sin copias, como antes: la cuenta de la Bandeja', () => {
    expect(texto(null, [], { sinResponder: 2, frenan: 0 })).not.toContain('Trabajando')
  })
})
