// T-187: lanzar un programa desde un hilo aparte, para que el primer lanzamiento de un ejecutable grande (Claude Code,
// Codex) no trabe al proceso principal de Iridium mientras Windows lo revisa.
import { describe, expect, it } from 'vitest'
import { calentar, ejecutarAparte } from '../src/main/infra/lanzar-aparte'

describe('ejecutarAparte', () => {
  it('corre el programa desde el hilo, avisa cuando se lanzó y devuelve lo que escribió', async () => {
    const { lanzado, salida } = ejecutarAparte(
      process.execPath,
      ['-e', 'console.log("hola " + process.env.DE_PRUEBA)'],
      {
        env: { ...process.env, DE_PRUEBA: 'hilo' },
      },
    )
    await lanzado
    expect((await salida)?.trim()).toBe('hola hilo')
  })

  it('con un programa que no existe, se cumple igual y la salida es null', async () => {
    const { lanzado, salida } = ejecutarAparte('Z:\no-existe\nada.exe', ['--version'])
    await lanzado
    expect(await salida).toBeNull()
  })

  it('si se pasa del tiempo, la salida es null', async () => {
    const { salida } = ejecutarAparte(process.execPath, ['-e', 'setTimeout(() => {}, 20000)'], {
      timeout: 300,
    })
    expect(await salida).toBeNull()
  })

  it('mientras el hilo lanza, este hilo sigue atendiendo', async () => {
    let vueltas = 0
    const reloj = setInterval(() => vueltas++, 5)
    await ejecutarAparte(process.execPath, ['-e', 'setTimeout(() => {}, 300)']).salida
    clearInterval(reloj)
    expect(vueltas).toBeGreaterThan(10)
  })
})

describe('calentar', () => {
  it('lanza una sola vez cada ejecutable', async () => {
    const a = calentar(process.execPath)
    expect(calentar(process.execPath)).toBe(a)
    await a
  })
})
