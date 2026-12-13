// R-197: el reloj de las conversaciones tardaba 5 s o más. Cada copia en paralelo terminada se buscaba una tras
// otra, y Codex tarda más de medio segundo por carpeta. Ahora se buscan todas a la vez.
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { Conversaciones } from '../src/main/app/conversacion'
import { leerPreguntasAbiertas } from '../src/main/app/proyectos'
import { ArchivoSesiones } from '../src/main/infra/sesiones'
import { crearMotorFalso, type Motor } from '../src/main/motor/motor'

const DEMORA = 150

describe('R-197, la lista de conversaciones con varias copias terminadas', () => {
  let raiz: string
  beforeEach(async () => {
    raiz = await mkdtemp(join(tmpdir(), 'iridium-r197-'))
  })
  afterEach(async () => {
    await rm(raiz, { recursive: true, force: true })
  })

  it('busca el proyecto y sus copias a la vez, no una tras otra', async () => {
    const base = crearMotorFalso({ pasoMs: 5 })
    const pedidas: string[] = []
    // Cada carpeta tarda como Codex: con 7 carpetas, una tras otra serían más de un segundo.
    const motor: Motor = {
      ...base,
      conversaciones: async (carpeta) => {
        pedidas.push(carpeta)
        await new Promise((r) => setTimeout(r, DEMORA))
        return carpeta.endsWith('copia-2')
          ? [{ id: 'de-la-copia', modificada: 2, titulo: 'Del frente' }]
          : carpeta === 'D:/Alfa'
            ? [{ id: 'del-proyecto', modificada: 1, titulo: 'Del proyecto' }]
            : []
      },
    }
    const copias = Array.from({ length: 6 }, (_, i) => ({
      nombre: `Frente ${i}`,
      carpeta: `D:/copias/copia-${i}`,
    }))
    const c = new Conversaciones({
      motor,
      registro: new ArchivoSesiones(join(raiz, 'sesiones.json')),
      preguntas: leerPreguntasAbiertas,
      alCambio: () => {},
      terminadas: async (ruta) => (ruta === 'D:/Alfa' ? copias : []),
    })

    const desde = Date.now()
    const lista = await c.lista('D:/Alfa')
    const tardo = Date.now() - desde

    expect(pedidas).toHaveLength(7)
    expect(tardo).toBeLessThan(DEMORA * 3)
    expect(lista.map((x) => [x.titulo, x.paralelo])).toEqual([
      ['Del frente', 'Frente 2'],
      ['Del proyecto', undefined],
    ])
  })
})
