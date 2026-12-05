// T-138 (Paridad): las reglas de los mensajes en cola: cuándo termina un turno, con qué sale y qué vuelve al cuadro.
import { describe, expect, it } from 'vitest'
import type { CambioConversacion, FichaSesion } from '../src/compartido/puente'
import { type EnCola, finDeTurno, pedidoDe, resumenDe, textoAlEditar } from '../src/renderer/cola'

const ficha = (estado: FichaSesion['estado']): FichaSesion => ({
  ruta: 'A',
  estado,
  preguntas: [],
  motivo: null,
})
const cambio = (
  f: FichaSesion | null,
  entradas: CambioConversacion['entradas'] = [],
): CambioConversacion => ({
  ruta: 'A',
  id: 'x',
  reiniciar: false,
  entradas,
  ficha: f,
  contexto: null,
})
const m = (texto: string, adjuntos: EnCola['adjuntos'] = []): EnCola => ({ id: 'c1', texto, adjuntos })

describe('finDeTurno', () => {
  it('solo cuando la ficha deja de trabajar', () => {
    expect(finDeTurno(ficha('trabajando'), cambio(ficha('trabajando')))).toBeNull()
    expect(finDeTurno(null, cambio(ficha('terminada')))).toBeNull()
    expect(finDeTurno(ficha('terminada'), cambio(ficha('terminada')))).toBeNull()
  })
  it('bien, detenida o con error', () => {
    expect(finDeTurno(ficha('trabajando'), cambio(ficha('terminada')))).toBe('ok')
    expect(
      finDeTurno(
        ficha('trabajando'),
        cambio(ficha('terminada'), [
          { tipo: 'aviso', id: 'e1', clase: 'detenida', texto: 'Detuviste a la IA.' },
        ]),
      ),
    ).toBe('detenida')
    expect(finDeTurno(ficha('trabajando'), cambio(ficha('error')))).toBe('error')
  })
})

describe('el mensaje', () => {
  it('sale con sus adjuntos, y sin la lista si no lleva', () => {
    expect(pedidoDe(m('hola'))).toEqual({ texto: 'hola' })
    const a = [{ tipo: 'archivo' as const, ruta: 'C:/x.log' }]
    expect(pedidoDe(m('', a))).toEqual({ texto: '', adjuntos: a })
  })
  it('vuelve al cuadro debajo de lo escrito', () => {
    expect(textoAlEditar('', m('uno'))).toBe('uno')
    expect(textoAlEditar('  ', m('uno'))).toBe('uno')
    expect(textoAlEditar('lo que había\n', m('uno'))).toBe('lo que había\n\nuno')
  })
  it('su renglón es la primera línea o cuántos adjuntos lleva', () => {
    expect(resumenDe(m('Primera\nsegunda'))).toBe('Primera')
    expect(resumenDe(m('', [{ tipo: 'archivo', ruta: 'a' }]))).toBe('1 adjunto')
    expect(
      resumenDe(
        m('', [
          { tipo: 'archivo', ruta: 'a' },
          { tipo: 'archivo', ruta: 'b' },
        ]),
      ),
    ).toBe('2 adjuntos')
  })
})
