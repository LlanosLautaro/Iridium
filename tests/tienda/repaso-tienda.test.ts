// T-182 — Lo que el repaso de privacidad suma para la Tienda (D-295): las rutas en UTF-16 de los binarios de Windows,
// los archivos con nombre de clave, de quién es cada archivo de una app armada (lo propio frena, lo de terceros
// avisa), los tramos de un archivo grande y lo que va al registro (sin lo encontrado).
import { describe, expect, it } from 'vitest'
import {
  describirHallazgo,
  origenEnLaApp,
  reglasDeRepaso,
  repasar,
  repasarNombres,
  resumenDelRepaso,
  textoDeBytes,
  tramos,
} from '../../src/main/core/repaso'

const PRIVADO = {
  carpetaProyectos: 'D:\\Datos\\Mis proyectos',
  usuario: 'ana',
  correo: 'ana@ejemplo.com',
  proyectos: ['Alfa Studio', 'Gamma'],
}

describe('el texto de un binario', () => {
  it('encuentra una ruta en UTF-16, también en un byte impar, sin contar dos veces lo UTF-8', () => {
    const utf16 = Buffer.from('C:\\Users\\ana\\AppData', 'utf16le')
    const binario = Buffer.concat([Buffer.from([0, 1, 2]), utf16, Buffer.from([0, 0])])
    const utf8 = Buffer.from('ruta: C:\\Users\\ana\\x', 'utf8')
    const hallazgos = repasar(
      [
        { archivo: 'Alfa.exe', texto: textoDeBytes(binario) },
        { archivo: 'out/main/index.js', texto: textoDeBytes(utf8) },
      ],
      reglasDeRepaso(PRIVADO),
    )
    expect(hallazgos).toEqual([
      { tipo: 'carpeta-usuario', archivo: 'Alfa.exe', veces: 1, frena: true },
      { tipo: 'carpeta-usuario', archivo: 'out/main/index.js', veces: 1, frena: true },
    ])
  })

  it('un archivo de un byte o vacío no falla', () => {
    expect(textoDeBytes(new Uint8Array())).toBe('')
    expect(textoDeBytes(Buffer.from('a'))).toBe('a')
  })
})

describe('los archivos con claves', () => {
  it('frenan en lo propio y avisan en lo de terceros; los de ejemplo no cuentan', () => {
    const h = repasarNombres([
      { archivo: 'resources/app.asar/.env' },
      { archivo: 'resources\\app.asar\\config\\firma.pem' },
      { archivo: 'resources/app.asar/.env.example' },
      { archivo: 'resources/app.asar/node_modules/x/id_rsa', frena: false },
      { archivo: 'resources/app.asar/out/main/index.js' },
    ])
    expect(h.map((x) => [x.archivo, x.frena])).toEqual([
      ['resources/app.asar/.env', true],
      ['resources\\app.asar\\config\\firma.pem', true],
      ['resources/app.asar/node_modules/x/id_rsa', false],
    ])
    const [primero] = h
    expect(primero && describirHallazgo(primero)).toBe(
      'un archivo con claves, una vez, en resources/app.asar/.env',
    )
  })
})

describe('de quién es cada archivo de la app', () => {
  it('lo propio es lo de resources fuera de los paquetes y de lo de Electron', () => {
    expect(origenEnLaApp('resources/app.asar/out/main/index.js')).toBe('propio')
    expect(origenEnLaApp('resources\\app-update.yml')).toBe('propio')
    expect(origenEnLaApp('resources/extension/manifest.json')).toBe('propio')
    expect(origenEnLaApp('resources/app.asar/node_modules/zod/index.js')).toBe('terceros')
    expect(origenEnLaApp('resources/app.asar.unpacked/node_modules/x/a.node')).toBe('terceros')
    expect(origenEnLaApp('resources/default_app.asar')).toBe('terceros')
    expect(origenEnLaApp('resources/elevate.exe')).toBe('terceros')
    expect(origenEnLaApp('Alfa.exe')).toBe('terceros')
    expect(origenEnLaApp('locales/es.pak')).toBe('terceros')
  })
})

describe('los tramos de un archivo grande', () => {
  it('cubren todo con un solape, y uno chico va de una vez', () => {
    expect(tramos(10, 100)).toEqual([{ desde: 0, hasta: 10 }])
    const t = tramos(250, 100, 10)
    expect(t).toEqual([
      { desde: 0, hasta: 100 },
      { desde: 90, hasta: 190 },
      { desde: 180, hasta: 250 },
    ])
  })
})

describe('lo que va al registro', () => {
  it('cuenta por tipo, sin archivos ni lo encontrado', () => {
    const hallazgos = repasar(
      [
        { archivo: 'a.js', texto: 'Gamma y Gamma · ana@ejemplo.com' },
        { archivo: 'captura-1.png', texto: 'Alfa Studio', frena: false },
      ],
      reglasDeRepaso(PRIVADO),
    )
    const r = resumenDelRepaso(hallazgos)
    expect(r).toEqual({ frenan: 2, avisan: 1, tipos: { proyecto: 3, correo: 1 } })
    expect(JSON.stringify(r)).not.toMatch(/Gamma|ana@|a\.js/)
  })
})
