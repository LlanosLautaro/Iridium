// T-478: después de «Esperar», Iridium se reinicia solo cuando no se corta nada, sin volver a preguntar.
import { describe, expect, it } from 'vitest'
import { type EsperaReinicio, type FaltaParaEntrar, textoDeEspera } from '../src/compartido/actualizar'
import { ReinicioEsperado } from '../src/main/app/reinicio-esperado'

const ia = (nombre: string): FaltaParaEntrar => ({ que: 'ia', nombre })
const fondo: FaltaParaEntrar = { que: 'fondo', nombre: 'Alfa' }

function armar() {
  const m = {
    version: true,
    faltan: [] as FaltaParaEntrar[],
    sale: true,
    reinicios: 0,
    sueltas: 0,
    vistas: [] as (EsperaReinicio | null)[],
    alQuietos: () => {},
  }
  const r = new ReinicioEsperado({
    hayVersion: () => m.version,
    faltan: () => m.faltan,
    quietos: async () => m.alQuietos(),
    reiniciar: async () => {
      m.reinicios++
      return m.sale
    },
    alCambiar: (e) => m.vistas.push(e),
    alSoltar: () => void m.sueltas++,
    registrar: () => {},
    // El reloj no corre en la prueba: se mira a mano.
    cadaMs: 1_000_000,
  })
  const mirar = async (veces: number) => {
    for (let i = 0; i < veces; i++) await r.mirar()
  }
  return { m, r, mirar }
}

describe('esperar para reiniciarse', () => {
  it('sin haberlo elegido no reinicia nunca', async () => {
    const { m, mirar } = armar()
    await mirar(10)
    expect(m.reinicios).toBe(0)
  })

  it('espera a la que escribe y a lo que dejó de fondo, y reinicia una sola vez', async () => {
    const { m, r, mirar } = armar()
    m.faltan = [ia('Alfa')]
    r.esperar()
    await mirar(5)
    m.faltan = [fondo]
    await mirar(5)
    expect(m.reinicios).toBe(0)
    m.faltan = []
    await mirar(10)
    expect(m.reinicios).toBe(1)
    expect(m.vistas).toEqual([{ faltan: [ia('Alfa')] }, { faltan: [fondo] }, { faltan: [] }])
    // Mientras se cierra, la barra sigue diciendo que se reinicia.
    expect(r.ver()).toEqual({ faltan: [] })
  })

  it('el instante entre una IA que termina y otra que empieza no alcanza', async () => {
    const { m, r, mirar } = armar()
    r.esperar()
    for (let i = 0; i < 4; i++) {
      m.faltan = []
      await mirar(2)
      m.faltan = [ia('Beta')]
      await mirar(1)
    }
    expect(m.reinicios).toBe(0)
  })

  it('si algo empieza en el último momento no corta: suelta lo frenado y sigue esperando', async () => {
    const { m, r, mirar } = armar()
    r.esperar()
    m.alQuietos = () => {
      expect(r.cerrando).toBe(true)
      m.faltan = [ia('Beta')]
    }
    await mirar(3)
    expect([m.reinicios, m.sueltas, r.cerrando]).toEqual([0, 1, false])
    m.alQuietos = () => {}
    m.faltan = []
    m.sale = false
    await mirar(3)
    expect([m.reinicios, m.sueltas]).toEqual([1, 2])
    m.sale = true
    await mirar(3)
    expect([m.reinicios, r.cerrando]).toEqual([2, true])
  })

  it('dejar de esperar vale también en el último momento, y sin versión lista no reinicia', async () => {
    const { m, r, mirar } = armar()
    m.version = false
    r.esperar()
    await mirar(5)
    m.version = true
    m.alQuietos = () => r.dejar()
    await mirar(5)
    expect([m.reinicios, r.ver()]).toEqual([0, null])
  })
})

it('la barra dice qué falta, y cómo dejar de esperar', () => {
  expect(textoDeEspera({ faltan: [ia('Alfa'), fondo] })).toEqual({
    corto: 'se reinicia solo: espera que termine la IA de Alfa y 1 más',
    largo:
      'Iridium se reinicia solo: espera que termine la IA de Alfa y que termine lo de fondo de la IA de Alfa. No pregunta de nuevo ni corta nada. Para no esperar más, toca Actualizar y después Cancelar.',
  })
  expect(textoDeEspera({ faltan: [] }).corto).toBe('se reinicia solo en unos segundos')
})
