// D-322: una app abierta por una prueba se cierra sola si quien la abrió ya no está.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { padresQueVigilar, procesoVive, vigilarPadres } from '../src/main/core/padre'
import { huerfanas, leerProcesos, type Proceso } from './e2e/limpiar-huerfanas'

describe('a quién vigila la app (D-322)', () => {
  it('la app de uso diario, a nadie', () => {
    expect(padresQueVigilar(undefined, false, 1234)).toEqual([])
  })

  it('lanzada por Playwright (las pruebas y las herramientas), a quien la lanzó', () => {
    expect(padresQueVigilar(undefined, true, 1234)).toEqual([1234])
  })

  it('IRIDIUM_PADRE suma otro (la tanda de pruebas), y «no» lo apaga todo', () => {
    expect(padresQueVigilar('777', false, 1234)).toEqual([777])
    expect(padresQueVigilar(' 777 ', true, 1234)).toEqual([1234, 777])
    expect(padresQueVigilar('1234', true, 1234)).toEqual([1234])
    expect(padresQueVigilar('no', true, 1234)).toEqual([])
  })

  it('un valor que no es un proceso no se vigila', () => {
    expect(padresQueVigilar('abc', true, 1234)).toEqual([1234])
    expect(padresQueVigilar('0', false, 1234)).toEqual([])
    expect(padresQueVigilar(undefined, true, 0)).toEqual([])
  })
})

describe('la vigilancia (D-322)', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('mientras viven no avisa; cuando falta uno, avisa una sola vez con cuál', () => {
    const vivos = new Set([5, 6])
    const alMorir = vi.fn()
    vigilarPadres([5, 6], (pid) => vivos.has(pid), alMorir, 1000)
    vi.advanceTimersByTime(5000)
    expect(alMorir).not.toHaveBeenCalled()
    vivos.delete(6)
    vi.advanceTimersByTime(1000)
    expect(alMorir).toHaveBeenCalledTimes(1)
    expect(alMorir).toHaveBeenCalledWith(6)
    vi.advanceTimersByTime(10_000)
    expect(alMorir).toHaveBeenCalledTimes(1)
  })

  it('se puede dejar de mirar, y sin nadie que vigilar no mira', () => {
    const alMorir = vi.fn()
    const dejar = vigilarPadres([5], () => false, alMorir, 1000)
    dejar()
    vigilarPadres([], () => false, alMorir, 1000)
    vi.advanceTimersByTime(5000)
    expect(alMorir).not.toHaveBeenCalled()
  })
})

describe('si un proceso existe (D-322)', () => {
  it('este proceso existe; uno inventado, no', () => {
    expect(procesoVive(process.pid)).toBe(true)
    expect(procesoVive(2 ** 22 - 3)).toBe(false)
  })
})

describe('las apps de prueba huérfanas (D-322)', () => {
  const repo = 'D:/Repo/Alfa'
  const app = (pid: number, padre: number, desde: number, comando?: string): Proceso => ({
    pid,
    padre,
    nombre: 'electron.exe',
    comando:
      comando ??
      `"D:/repo/alfa/node_modules/electron/dist/electron.exe" -r D:/Repo/Alfa/node_modules/playwright-core/lib/loader.js .`,
    desde,
  })
  const otro = (pid: number, desde: number): Proceso => ({
    pid,
    padre: 1,
    nombre: 'node.exe',
    comando: 'node',
    desde,
  })

  it('la que perdió a quien la abrió es huérfana; la de una tanda que sigue corriendo, no', () => {
    expect(huerfanas([app(10, 99, 1000), app(20, 30, 1000), otro(30, 500)], repo)).toEqual([10])
  })

  it('si Windows reusó el número de quien la abrió (arrancó después que ella), también', () => {
    expect(huerfanas([app(10, 30, 1000), otro(30, 5000)], repo)).toEqual([10])
  })

  it('no toca lo que no es una app de prueba de esta carpeta', () => {
    const lista = [
      app(10, 99, 1000, '"D:/Otra/electron.exe" -r D:/Otra/node_modules/playwright-core/lib/loader.js .'),
      app(11, 99, 1000, '"D:/Repo/Alfa/node_modules/electron/dist/electron.exe" .'),
      { ...app(12, 99, 1000), nombre: 'Iridium.exe' },
      // Los procesos de adentro de la app cuelgan de ella, no de Playwright.
      app(13, 20, 1000, '"D:/Repo/Alfa/node_modules/electron/dist/electron.exe" --type=renderer'),
    ]
    expect(huerfanas(lista, repo)).toEqual([])
  })

  it('lee la lista de PowerShell aunque un comando traiga un carácter de control sin escapar', () => {
    const tab = String.fromCharCode(9)
    const uno = `{"pid":7,"padre":1,"nombre":"node.exe","comando":"node a${tab}b","desde":5}`
    expect(leerProcesos(`[${uno}]`)).toEqual([
      { pid: 7, padre: 1, nombre: 'node.exe', comando: 'node a b', desde: 5 },
    ])
    expect(leerProcesos(uno)).toHaveLength(1)
    expect(leerProcesos('  ')).toEqual([])
  })
})
