// T-318: mencionar estilos y movimientos de la Biblioteca en el chat (D-196). Una cita por cada uno, con su nombre y cómo
// leerlo, dicha como referencia a mano: sin pedir ni ordenar que se use.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { type MuestraCatalogo, muestraDeArchivo } from '../src/compartido/biblioteca'
import {
  type Cita,
  citaMuestra,
  claveMuestra,
  leerCitas,
  mensajeConCitas,
  sumarCita,
} from '../src/compartido/citas'

const deCarpeta = (carpeta: string): MuestraCatalogo[] =>
  readdirSync(join(__dirname, '..', 'recursos/biblioteca', carpeta)).flatMap((f) => {
    const ruta = `${carpeta}/${f}`
    const m = muestraDeArchivo(ruta, readFileSync(join(__dirname, '..', 'recursos/biblioteca', ruta), 'utf8'))
    return m ? [m] : []
  })
const ESTILOS = { ruta: 'diseno/estilos.md', titulo: 'Estilos para empezar una dirección' }
const todas = [...deCarpeta('diseno/estilos'), ...deCarpeta('diseno/movimiento')]

describe('citaMuestra', () => {
  it('dice cuál es, su archivo, su catálogo y con qué se lee', () => {
    const papel = todas.find((m) => m.clave === 'papel-y-tinta') as MuestraCatalogo
    const c = citaMuestra(papel, ESTILOS)
    expect(c).toMatchObject({ clave: claveMuestra(papel.ruta), tipo: 'Biblioteca', nombre: 'Papel y tinta' })
    for (const parte of [
      'El estilo «Papel y tinta»',
      '`diseno/estilos/papel-y-tinta.css`',
      '`diseno/estilos.md`',
    ])
      expect(c.texto).toContain(parte)
    expect(c.texto).toContain('`biblioteca_leer`')
    expect(c.texto).toContain('referencia a mano')
  })

  it('ninguna, de las de verdad, pide ni ordena usarla', () => {
    expect(todas).toHaveLength(10)
    for (const m of todas) {
      // La frase propia de cada una es descripción de su catálogo; lo que escribe Iridium es el resto.
      const texto = citaMuestra({ ...m, detalle: '' }, ESTILOS).texto
      expect(texto, m.nombre).not.toMatch(
        /\b([uú]sal[ao]|usa|aplica|aplícal[ao]|quiero|debes|tienes que|hazlo|léel[ao])\b/i,
      )
    }
  })

  it('varias van juntas sin repetirse, se quita una sola y lo escrito sigue entero', () => {
    const [a, b, c] = todas.map((m) => citaMuestra(m, ESTILOS)) as [Cita, Cita, Cita]
    const citas = [a, b, c, b].reduce<Cita[]>(sumarCita, [])
    expect(citas.map((x) => x.nombre)).toEqual([a.nombre, b.nombre, c.nombre])
    const leido = leerCitas(
      mensajeConCitas(
        citas.filter((x) => x.clave !== b.clave),
        'Algo así, pero claro.',
      ),
    )
    expect(leido.etiquetas.map((e) => e?.nombre)).toEqual([a.nombre, c.nombre])
    expect(leido.citas[0]).toBe(a.texto)
    expect(leido.texto).toBe('Algo así, pero claro.')
  })
})
