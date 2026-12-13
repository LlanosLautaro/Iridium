// T-182 — Las reglas del catálogo de la Tienda (D-295): la ficha y el índice con sus esquemas, armar el índice, leer
// el `latest.yml` de una app, las direcciones que se aceptan para bajar y el `id` de una app.
import { createHash } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import {
  armarIndice,
  direccionEnCatalogo,
  direccionInstalador,
  direccionLatest,
  idDeNombre,
  interpretarFicha,
  interpretarIndice,
  leemeDelCatalogo,
  leerLatestYml,
  repoDelCatalogo,
  seAceptaParaBajar,
} from '../../src/main/core/tienda'

const FICHA = {
  version: 1,
  id: 'alfa',
  nombre: 'Alfa',
  descripcion: 'Una app de muestra.',
  icono: 'icono.png',
  capturas: ['captura-1.png', 'captura-2.png'],
  versiones: 'cuenta/alfa-versiones',
  instalada: { carpeta: 'Alfa', exe: 'Alfa.exe' },
  publica: 'cuenta',
  cambios: '',
  publicadaEl: '2026-12-07',
}

const SHA = createHash('sha512').update('instalador').digest('base64')

describe('la ficha', () => {
  it('pasa la buena e ignora los campos que no conoce', () => {
    const f = interpretarFicha(JSON.stringify({ ...FICHA, algoNuevo: 'x' }))
    expect(f?.nombre).toBe('Alfa')
    expect(f && 'algoNuevo' in f).toBe(false)
  })

  it('rechaza largos de más, rutas en la carpeta o el exe, y repos que no son de GitHub', () => {
    expect(interpretarFicha(JSON.stringify({ ...FICHA, nombre: 'x'.repeat(61) }))).toBeNull()
    expect(interpretarFicha(JSON.stringify({ ...FICHA, descripcion: 'x'.repeat(301) }))).toBeNull()
    expect(interpretarFicha(JSON.stringify({ ...FICHA, cambios: 'x'.repeat(2001) }))).toBeNull()
    expect(
      interpretarFicha(JSON.stringify({ ...FICHA, instalada: { carpeta: '..\\Windows', exe: 'a.exe' } })),
    ).toBeNull()
    expect(
      interpretarFicha(JSON.stringify({ ...FICHA, instalada: { carpeta: 'Alfa', exe: 'a.bat' } })),
    ).toBeNull()
    expect(interpretarFicha(JSON.stringify({ ...FICHA, versiones: 'https://otro.sitio/x' }))).toBeNull()
    expect(interpretarFicha(JSON.stringify({ ...FICHA, capturas: ['../../x.png'] }))).toBeNull()
    expect(
      interpretarFicha(JSON.stringify({ ...FICHA, capturas: Array(7).fill('captura-1.png') })),
    ).toBeNull()
    expect(interpretarFicha('no es json')).toBeNull()
  })

  it('una de un esquema más nuevo no se toma como ficha', () => {
    expect(interpretarFicha(JSON.stringify({ ...FICHA, version: 3 }))).toBeNull()
    // Una versión 1 con el número de la 2 no tiene lo de la 2: tampoco.
    expect(interpretarFicha(JSON.stringify({ ...FICHA, version: 2 }))).toBeNull()
  })
})

describe('el índice', () => {
  const ahora = new Date(2026, 11, 7, 9, 5)

  it('se arma con las fichas buenas, en orden, y dice cuáles saltó', () => {
    const { indice, saltadas } = armarIndice(
      [
        { carpeta: 'beta', texto: JSON.stringify({ ...FICHA, id: 'beta', nombre: 'Beta' }) },
        { carpeta: 'alfa', texto: JSON.stringify(FICHA) },
        { carpeta: 'rota', texto: '{' },
        { carpeta: 'gamma', texto: JSON.stringify({ ...FICHA, id: 'otra' }) },
      ],
      ahora,
    )
    expect(indice.actualizado).toBe('2026-12-07T09:05')
    expect(indice.apps.map((a) => a.id)).toEqual(['alfa', 'beta'])
    expect(indice.apps[0]?.capturas).toBe(2)
    expect(saltadas).toEqual(['rota', 'gamma'])
    expect(leemeDelCatalogo(indice)).toContain('- **Alfa**: Una app de muestra.')
  })

  it('al leerlo se saltan las apps rotas y las repetidas; las de una Iridium más nueva se ven sin Instalar', () => {
    const { indice } = armarIndice([{ carpeta: 'alfa', texto: JSON.stringify(FICHA) }], ahora)
    const texto = JSON.stringify({
      ...indice,
      apps: [
        ...indice.apps,
        { ...indice.apps[0] },
        { id: 'rota' },
        { version: 3, id: 'delta', nombre: 'Delta', descripcion: 'De otra época', algo: 1 },
      ],
    })
    const r = interpretarIndice(texto)
    expect(r.saltadas).toBe(2)
    expect(r.apps).toEqual([
      expect.objectContaining({ tipo: 'app', app: expect.objectContaining({ id: 'alfa' }) }),
      { tipo: 'mas-nueva', id: 'delta', nombre: 'Delta', descripcion: 'De otra época' },
    ])
  })

  it('no acepta lo que no es un índice ni uno de más de 1 MB', () => {
    expect(() => interpretarIndice('[]')).toThrow(/forma/)
    expect(() => interpretarIndice(' '.repeat(1024 * 1024 + 1))).toThrow(/grande/)
  })
})

describe('el latest.yml', () => {
  it('lee los campos de primer nivel, con y sin comillas, sin confundirse con files:', () => {
    const v = leerLatestYml(
      [
        'version: 1.4.2',
        'files:',
        '  - url: Otro-Setup.exe',
        `    sha512: ${createHash('sha512').update('otro').digest('base64')}`,
        '    size: 1',
        "path: 'Alfa-Setup-1.4.2.exe'",
        `sha512: "${SHA}"`,
        'size: 81234567',
        "releaseDate: '2026-12-07T10:00:00.000Z'",
      ].join('\r\n'),
    )
    expect(v).toEqual({
      version: '1.4.2',
      archivo: 'Alfa-Setup-1.4.2.exe',
      sha512: SHA,
      tamano: 81234567,
      fecha: '2026-12-07T10:00:00.000Z',
    })
  })

  it('rechaza un path con carpetas o que no es un .exe, y una huella rota', () => {
    const con = (path: string, sha = SHA) => leerLatestYml(`version: 1.0.0\npath: ${path}\nsha512: ${sha}\n`)
    expect(con('Alfa.exe')).not.toBeNull()
    expect(con('../Alfa.exe')).toBeNull()
    expect(con('sub/Alfa.exe')).toBeNull()
    expect(con('Alfa.msi')).toBeNull()
    expect(con('Alfa.exe', 'abc')).toBeNull()
  })
})

describe('las direcciones', () => {
  it('arma las de GitHub sin la API', () => {
    expect(direccionEnCatalogo('cuenta/iridium-tienda', 'apps', 'alfa', 'icono.png')).toBe(
      'https://raw.githubusercontent.com/cuenta/iridium-tienda/main/apps/alfa/icono.png',
    )
    expect(direccionLatest('cuenta/alfa-versiones')).toBe(
      'https://github.com/cuenta/alfa-versiones/releases/latest/download/latest.yml',
    )
    expect(direccionInstalador('cuenta/alfa-versiones', 'Alfa Setup 1.0.0.exe')).toBe(
      'https://github.com/cuenta/alfa-versiones/releases/latest/download/Alfa%20Setup%201.0.0.exe',
    )
    expect(() => direccionEnCatalogo('cuenta/iridium-tienda', '..', 'x')).toThrow()
    expect(() => direccionLatest('cuenta/../otra')).toThrow()
  })

  it('acepta solo https a los dominios de GitHub de cada caso', () => {
    expect(seAceptaParaBajar('https://raw.githubusercontent.com/a/b/main/catalogo.json', 'catalogo')).toBe(
      true,
    )
    expect(seAceptaParaBajar('https://github.com/a/b/releases/latest/download/latest.yml', 'versiones')).toBe(
      true,
    )
    expect(seAceptaParaBajar('https://objects.githubusercontent.com/x', 'versiones')).toBe(true)
    expect(seAceptaParaBajar('https://release-assets.githubusercontent.com/x', 'versiones')).toBe(true)
    expect(seAceptaParaBajar('http://github.com/a', 'versiones')).toBe(false)
    expect(seAceptaParaBajar('https://github.com:8443/a', 'versiones')).toBe(false)
    expect(seAceptaParaBajar('https://usuario@github.com/a', 'versiones')).toBe(false)
    expect(seAceptaParaBajar('https://127.0.0.1/a', 'versiones')).toBe(false)
    expect(seAceptaParaBajar('https://192.168.0.10/a', 'versiones')).toBe(false)
    expect(seAceptaParaBajar('https://github.com.otro.sitio/a', 'versiones')).toBe(false)
    expect(seAceptaParaBajar('https://github.com/a', 'catalogo')).toBe(false)
    expect(seAceptaParaBajar('no es una dirección', 'catalogo')).toBe(false)
  })

  it('el catálogo se configura como dueño/repo', () => {
    expect(repoDelCatalogo(' cuenta/iridium-tienda ')).toBe('cuenta/iridium-tienda')
    expect(repoDelCatalogo('https://github.com/cuenta/x')).toBeNull()
    expect(repoDelCatalogo(undefined)).toBeNull()
  })
})

describe('el id de una app', () => {
  it('sale del nombre: minúsculas, sin acentos, con guiones', () => {
    expect(idDeNombre('Alfa Ñandú')).toBe('alfa-nandu')
    expect(idDeNombre('  Beta: el visor!  ')).toBe('beta-el-visor')
    expect(idDeNombre('¿¿??')).toBe('app')
    expect(idDeNombre('x'.repeat(50)).length).toBe(40)
  })
})
