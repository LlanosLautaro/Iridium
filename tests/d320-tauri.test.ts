// La Revisión en una app Tauri (D-320): el receptor saca la captura de un rectángulo de la pantalla, y la regla que
// elige la pantalla y el recorte.
import { request } from 'node:http'
import { afterEach, beforeEach, describe, expect, test } from 'vitest'
import { ID_EXTENSION, type PedidoCaptura } from '../src/compartido/revision'
import { recorteEnPantalla } from '../src/main/core/revision/pantalla'
import { arrancarReceptor, type Receptor } from '../src/main/infra/revision/receptor'

let receptor: Receptor
const pedidos: PedidoCaptura[] = []

function pedir(ruta: string, cuerpo: string, origen = `chrome-extension://${ID_EXTENSION}`) {
  return new Promise<{ estado: number; cuerpo: string }>((listo, fallo) => {
    const req = request(
      {
        host: '127.0.0.1',
        port: receptor.puerto,
        path: ruta,
        method: 'POST',
        headers: { host: `127.0.0.1:${receptor.puerto}`, origin: origen, 'content-type': 'application/json' },
      },
      (res) => {
        let texto = ''
        res.on('data', (c) => {
          texto += c
        })
        res.on('end', () => listo({ estado: res.statusCode ?? 0, cuerpo: texto }))
      },
    )
    req.on('error', fallo)
    req.end(cuerpo)
  })
}

describe('POST /captura', () => {
  beforeEach(async () => {
    pedidos.length = 0
    receptor = await arrancarReceptor(
      {
        estado: async () => ({ version: '0', proyecto: null, proyectos: [] }),
        comentario: async () => ({ tipo: 'sin-proyecto', proyectos: [] }),
        direccion: async () => {},
        captura: async (r) => {
          pedidos.push(r)
          return { captura: 'data:image/png;base64,AAAA' }
        },
      },
      { puerto: 0 },
    )
  })
  afterEach(() => receptor.cerrar())

  test('con el origen de la extensión devuelve la captura del rectángulo', async () => {
    const r = await pedir('/captura', JSON.stringify({ x: 100, y: 200, w: 300, h: 40 }))
    expect(r.estado).toBe(200)
    expect(JSON.parse(r.cuerpo)).toEqual({ captura: 'data:image/png;base64,AAAA' })
    expect(pedidos).toEqual([{ x: 100, y: 200, w: 300, h: 40 }])
  })

  test('otro origen no saca nada de la pantalla', async () => {
    const r = await pedir('/captura', JSON.stringify({ x: 0, y: 0, w: 10, h: 10 }), 'http://tauri.localhost')
    expect(r.estado).toBe(403)
    expect(pedidos).toEqual([])
  })

  test('un rectángulo mal formado o vacío: 400', async () => {
    expect((await pedir('/captura', JSON.stringify({ x: 0, y: 0, w: 0, h: 10 }))).estado).toBe(400)
    expect((await pedir('/captura', JSON.stringify({ x: 1.5, y: 0, w: 10, h: 10 }))).estado).toBe(400)
    expect((await pedir('/captura', '{')).estado).toBe(400)
    expect(pedidos).toEqual([])
  })

  test('sin quién capture (un receptor viejo), 404', async () => {
    await receptor.cerrar()
    receptor = await arrancarReceptor(
      {
        estado: async () => ({ version: '0', proyecto: null, proyectos: [] }),
        comentario: async () => ({ tipo: 'sin-proyecto', proyectos: [] }),
        direccion: async () => {},
      },
      { puerto: 0 },
    )
    expect((await pedir('/captura', JSON.stringify({ x: 0, y: 0, w: 10, h: 10 }))).estado).toBe(404)
  })
})

describe('qué pantalla y qué recorte', () => {
  const principal = { id: 1, bounds: { x: 0, y: 0, width: 1280, height: 720 }, scaleFactor: 1.5 }
  const derecha = { id: 2, bounds: { x: 1280, y: 0, width: 1920, height: 1080 }, scaleFactor: 1 }

  test('en la pantalla con escala, el recorte va en sus píxeles reales', () => {
    // 150 px reales = 100 px de Electron con escala 1,5.
    const r = recorteEnPantalla(
      { x: 150, y: 300, w: 450, h: 60 },
      { x: 100, y: 200, width: 300, height: 40 },
      [principal, derecha],
    )
    expect(r).toEqual({ pantalla: 1, x: 150, y: 300, w: 450, h: 60 })
  })

  test('en la segunda pantalla, relativo a su borde', () => {
    const r = recorteEnPantalla(
      { x: 2000, y: 100, w: 200, h: 50 },
      { x: 1500, y: 100, width: 200, height: 50 },
      [principal, derecha],
    )
    expect(r).toEqual({ pantalla: 2, x: 220, y: 100, w: 200, h: 50 })
  })

  test('lo que se sale del borde se corta; fuera de todas, nada', () => {
    const r = recorteEnPantalla(
      { x: 1650, y: 900, w: 400, h: 200 },
      { x: 1100, y: 600, width: 266, height: 133 },
      [principal],
    )
    expect(r).toEqual({ pantalla: 1, x: 1650, y: 900, w: 270, h: 180 })
    expect(
      recorteEnPantalla({ x: 9000, y: 0, w: 10, h: 10 }, { x: 9000, y: 0, width: 10, height: 10 }, [
        principal,
      ]),
    ).toBeNull()
  })
})
