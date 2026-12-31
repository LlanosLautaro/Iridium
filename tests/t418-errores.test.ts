// T-418: un pedido que falla llega a la ventana solo con su motivo, por cualquiera de los métodos del puente, y nadie más
// lo limpia por su cuenta.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { beforeAll, describe, expect, it, vi } from 'vitest'

const falla = vi.hoisted(() => ({ con: '' }))
const puente = vi.hoisted(() => ({ api: {} as Record<string, (...a: unknown[]) => Promise<unknown>> }))
vi.mock('electron', () => ({
  contextBridge: {
    exposeInMainWorld: (_: string, api: typeof puente.api) => {
      puente.api = api
    },
  },
  // Como Electron: el error del proceso principal llega con el canal y su clase adelante.
  ipcRenderer: {
    invoke: (canal: string) =>
      Promise.reject(new Error(`Error invoking remote method '${canal}': ${falla.con}`)),
    on: () => {},
    send: () => {},
    removeListener: () => {},
  },
  webFrame: { getZoomFactor: () => 1 },
  webUtils: {},
}))

const mensajeDe = (metodo: string) =>
  puente.api[metodo]?.('a', 'b', 'c').then(
    () => 'no falló',
    (e: Error) => e.message,
  )

describe('los errores, sin texto de máquina (T-418)', () => {
  beforeAll(async () => {
    vi.stubGlobal('window', { addEventListener: () => {} })
    await import('../src/preload/index')
  })

  it.each([
    ['Error: R-1 ya no está', 'R-1 ya no está'],
    ['TypeError: falta la ruta', 'falta la ruta'],
    ['Error: Error: dos veces', 'dos veces'],
    ['No se pudo: Error: esto lo dice el motivo', 'No se pudo: Error: esto lo dice el motivo'],
  ])('«%s» se lee «%s»', async (con, dice) => {
    falla.con = con
    expect(await mensajeDe('responder')).toBe(dice)
  })

  it('vale para todos los pedidos: ninguno sale por otro lado', () => {
    const codigo = readFileSync(join(__dirname, '../src/preload/index.ts'), 'utf8')
    expect(codigo.match(/ipcRenderer\.invoke\(/g)).toHaveLength(1)
    expect(codigo.match(/\bpedir\(CANALES\./g)?.length).toBeGreaterThan(200)
  })

  it('ninguna pantalla lo limpia aparte', () => {
    const carpeta = join(__dirname, '../src/renderer')
    const con = readdirSync(carpeta, { recursive: true, encoding: 'utf8' }).filter(
      (a) => /\.tsx?$/.test(a) && readFileSync(join(carpeta, a), 'utf8').includes('invoking remote method'),
    )
    expect(con).toEqual([])
  })
})
