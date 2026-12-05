// T-163: un solo ícono en la barra de tareas. La ventana y el acceso anclado se juntan si dicen la misma identidad.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { accesoArreglado, ID_DE_WINDOWS } from '../src/main/core/identidad'

const raiz = join(__dirname, '..')

describe('T-163 › la identidad ante Windows', () => {
  it('es la misma que el instalador pone en los accesos directos', () => {
    const yml = readFileSync(join(raiz, 'electron-builder.yml'), 'utf8')
    const appId = /^appId:\s*(\S+)/m.exec(yml)?.[1]
    expect(appId).toBe(ID_DE_WINDOWS)
  })

  it('el programa la dice antes de abrir la ventana', () => {
    const index = readFileSync(join(raiz, 'src/main/index.ts'), 'utf8')
    const dice = index.indexOf('app.setAppUserModelId(ID_DE_WINDOWS)')
    expect(dice).toBeGreaterThan(-1)
    expect(dice).toBeLessThan(index.indexOf('app.whenReady()'))
  })
})

describe('T-163 › el ícono anclado de antes', () => {
  const instalada = 'C:\\Users\\Alfa\\AppData\\Local\\Programs\\iridium\\Iridium.exe'

  it('el que apunta a win-unpacked pasa a la instalada, con la identidad', () => {
    const viejo = { destino: 'D:\\Codigo\\Iridium\\release\\win-unpacked\\Iridium.exe' }
    expect(accesoArreglado(viejo, instalada)).toEqual({ destino: instalada, id: ID_DE_WINDOWS })
  })

  it('el de la instalada sin identidad la recibe', () => {
    expect(accesoArreglado({ destino: instalada.toLowerCase() }, instalada)).toEqual({
      destino: instalada,
      id: ID_DE_WINDOWS,
    })
  })

  it('el que ya está bien no se toca', () => {
    expect(accesoArreglado({ destino: instalada, id: ID_DE_WINDOWS }, instalada)).toBeNull()
  })

  it('los de otros programas no se tocan', () => {
    expect(accesoArreglado({ destino: 'C:\\Program Files\\Beta\\Beta.exe' }, instalada)).toBeNull()
    expect(accesoArreglado({ destino: 'C:\\Gamma\\win-unpacked\\Gamma.exe' }, instalada)).toBeNull()
  })
})
