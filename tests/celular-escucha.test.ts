// La escucha del celular (Q-470): el «Trabajando» se desincronizaba porque una conexión de eventos muerta sin avisar
// no se notaba, y al volver a conectar nadie pedía lo que cambió en el medio. Y dos pedidos a la vez podían dejar la
// respuesta vieja encima de la nueva.
import { afterEach, describe, expect, it, vi } from 'vitest'
import { escucharFlujo, unaALaVez } from '../movil/src/escucha'

/** Una respuesta de eventos que se controla desde la prueba. */
function flujo() {
  let control: ReadableStreamDefaultController<Uint8Array> | null = null
  const cuerpo = new ReadableStream<Uint8Array>({
    start(c) {
      control = c
    },
  })
  const t = new TextEncoder()
  return {
    respuesta: new Response(cuerpo, { status: 200 }),
    mandar: (texto: string) => control?.enqueue(t.encode(texto)),
    cerrar: () => control?.close(),
  }
}

const esperar = (ms: number) => new Promise((listo) => setTimeout(listo, ms))
/** Hasta que se cumpla: con la PC cargada, una espera fija de pocos ms no alcanza (T-327). */
const hasta = (f: () => void) => vi.waitFor(f, { timeout: 10_000, interval: 5 })

describe('escucharFlujo', () => {
  let dejar: (() => void) | null = null
  afterEach(() => dejar?.())

  it('pasa los cambios y no avisa de reconexión la primera vez', async () => {
    const f = flujo()
    const cambios: unknown[] = []
    const conectado = vi.fn()
    dejar = escucharFlujo({
      abrir: async () => f.respuesta,
      alCambio: (e) => cambios.push(e),
      alConectado: conectado,
      alQuitado: () => {},
    })
    await esperar(20)
    f.mandar(': hola\n\nevent: cambio\ndata: {"que":"proyectos"}\n\n')
    await hasta(() => expect(cambios).toEqual([{ que: 'proyectos' }]))
    expect(conectado).not.toHaveBeenCalled()
  })

  it('si la conexión se corta, vuelve a conectar y pide todo de nuevo', async () => {
    const flujos = [flujo(), flujo()]
    let abiertas = 0
    const conectado = vi.fn()
    dejar = escucharFlujo({
      abrir: async () => flujos[abiertas++]?.respuesta ?? null,
      alCambio: () => {},
      alConectado: conectado,
      alQuitado: () => {},
      reintentoMs: 10,
    })
    await esperar(20)
    flujos[0]?.cerrar()
    await hasta(() => expect(conectado).toHaveBeenCalled())
    await esperar(40)
    expect(abiertas).toBe(2)
    expect(conectado).toHaveBeenCalledTimes(1)
  })

  it('abierta con la PC apagada, al volver la PC también pide todo (AN-I9: lo que espera sale solo)', async () => {
    const f = flujo()
    let abiertas = 0
    const conectado = vi.fn()
    dejar = escucharFlujo({
      abrir: async () => {
        abiertas++
        if (abiertas < 3) throw new Error('la PC no está')
        return f.respuesta
      },
      alCambio: () => {},
      alConectado: conectado,
      alQuitado: () => {},
      reintentoMs: 10,
    })
    await hasta(() => expect(conectado).toHaveBeenCalled())
    await esperar(40)
    expect(abiertas).toBe(3)
    expect(conectado).toHaveBeenCalledTimes(1)
  })

  it('una conexión muerta sin avisar (sin latidos) se da por cortada y se abre otra', async () => {
    const flujos = [flujo(), flujo()]
    let abiertas = 0
    const conectado = vi.fn()
    dejar = escucharFlujo({
      abrir: async () => flujos[abiertas++]?.respuesta ?? null,
      alCambio: () => {},
      alConectado: conectado,
      alQuitado: () => {},
      esperaMs: 50,
      reintentoMs: 10,
    })
    // La primera nunca manda nada: ni latido ni fin.
    await hasta(() => expect(conectado).toHaveBeenCalled())
    expect(abiertas).toBeGreaterThanOrEqual(2)
  })

  it('los latidos la mantienen viva', async () => {
    const f = flujo()
    let abiertas = 0
    dejar = escucharFlujo({
      abrir: async () => {
        abiertas++
        return f.respuesta
      },
      alCambio: () => {},
      alConectado: () => {},
      alQuitado: () => {},
      esperaMs: 600,
      reintentoMs: 10,
    })
    // En total, más que `esperaMs`; entre dos latidos, mucho menos.
    for (let i = 0; i < 8; i++) {
      await esperar(100)
      f.mandar(': latido\n\n')
    }
    expect(abiertas).toBe(1)
  })

  it('si se corta una conexión abierta, avisa una vez aunque los reintentos fallen (AN-I7: «Tu PC no responde» quieto)', async () => {
    const f = flujo()
    let abiertas = 0
    const caido = vi.fn()
    dejar = escucharFlujo({
      abrir: async () => {
        abiertas++
        if (abiertas === 1) return f.respuesta
        throw new Error('la PC no está')
      },
      alCambio: () => {},
      alConectado: () => {},
      alQuitado: () => {},
      alCaido: caido,
      reintentoMs: 10,
    })
    await esperar(20)
    expect(caido).not.toHaveBeenCalled()
    f.cerrar()
    await hasta(() => expect(abiertas).toBeGreaterThanOrEqual(3))
    expect(caido).toHaveBeenCalledTimes(1)
  })

  it('al dejar de escuchar no avisa de un corte', async () => {
    const f = flujo()
    const caido = vi.fn()
    dejar = escucharFlujo({
      abrir: async () => f.respuesta,
      alCambio: () => {},
      alConectado: () => {},
      alQuitado: () => {},
      alCaido: caido,
    })
    await esperar(20)
    dejar()
    dejar = null
    await esperar(20)
    expect(caido).not.toHaveBeenCalled()
  })

  it('un 401 deja de escuchar: el celular fue quitado', async () => {
    let abiertas = 0
    const quitado = vi.fn()
    dejar = escucharFlujo({
      abrir: async () => {
        abiertas++
        return new Response(null, { status: 401 })
      },
      alCambio: () => {},
      alConectado: () => {},
      alQuitado: quitado,
      reintentoMs: 10,
    })
    await hasta(() => expect(quitado).toHaveBeenCalled())
    await esperar(40)
    expect(quitado).toHaveBeenCalledTimes(1)
    expect(abiertas).toBe(1)
  })
})

describe('unaALaVez', () => {
  it('no corre dos a la vez: lo pedido en el medio corre una vez al terminar, con lo último', async () => {
    const corridas: number[] = []
    let enCurso = 0
    let maximo = 0
    const tarea = unaALaVez(async (n: number) => {
      enCurso++
      maximo = Math.max(maximo, enCurso)
      await esperar(20)
      corridas.push(n)
      enCurso--
    })
    void tarea(1)
    void tarea(2)
    void tarea(3)
    await hasta(() => expect(corridas).toHaveLength(2))
    await esperar(40)
    expect(maximo).toBe(1)
    expect(corridas).toEqual([1, 3])
  })

  it('sigue andando después de una que falla', async () => {
    const corridas: number[] = []
    const tarea = unaALaVez(async (n: number) => {
      corridas.push(n)
      if (n === 1) throw new Error('sin PC')
    })
    await tarea(1).catch(() => {})
    await tarea(2)
    expect(corridas).toEqual([1, 2])
  })
})
