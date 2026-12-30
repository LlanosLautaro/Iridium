// Lo que baja la Biblioteca publicada no se cree (PL-I30, T-372, E-113; `definicion-biblioteca-aparte.md` › Seguridad):
// con cualquier cosa mal, entra nada y la biblioteca queda como estaba.
import { createHash } from 'node:crypto'
import { readdir } from 'node:fs/promises'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { armarPublicada, textoDeFicha } from '../src/main/core/biblioteca-publicar'
import { armarZip, leerZip } from '../src/main/core/zip'
import {
  A,
  B,
  base,
  type Copia,
  dosCopias,
  entrada,
  github,
  limpiar,
  preparar,
  TRES,
  todo,
} from './pl30-copias'

/** Un zip con lo que se le diga en la lista: `armarZip` no deja hacer uno malo. */
function zipCon(archivos: { ruta: string; datos: Buffer }[], tocar: (zip: Buffer, central: number) => void) {
  const zip = armarZip(archivos)
  tocar(zip, zip.readUInt32LE(zip.length - 6))
  return zip
}
describe('lo que se baja no se cree', () => {
  let una: Copia
  let otra: Copia
  // Las mismas para todos: cada caso comprueba que no cambió nada.
  beforeAll(async () => {
    await preparar()
    ;({ una, otra } = await dosCopias())
    await otra.poner({ [B]: entrada('Mundos', 'Mío.') })
    await otra.abrir()
  })
  afterAll(limpiar)
  const BUENO = new Map(Object.entries({ ...TRES, [A]: entrada('Mapas', 'Dos.') }))
  const DIA = '2026-12-30T10:00:00.000Z'
  const sano = armarPublicada(BUENO, DIA)
  const lista = [...sano.archivos].map(([ruta, datos]) => ({ ruta, datos }))
  /** Con la huella del zip que sí es: lo que falla es lo de adentro. */
  const fichaDe = (zip: Buffer, x: object = {}) =>
    textoDeFicha({ ...sano.ficha, huella: createHash('sha256').update(zip).digest('hex'), ...x })
  const con = (zip: Buffer, x: object = {}): [string, Buffer] => [fichaDe(zip, x), zip]
  const extra = (ruta: string) => armarZip([...lista, { ruta, datos: Buffer.from('x') }])
  const bomba = () => {
    const datos = Buffer.alloc(200 * 1024 * 1024)
    const zip = armarZip([{ ruta: A, datos }])
    // Dice que mide poco.
    zip.writeUInt32LE(100, zip.readUInt32LE(zip.length - 6) + 24)
    return zip
  }
  const casos: [string, () => [string, Buffer], RegExp][] = [
    [
      'con la huella mal',
      () => [textoDeFicha(sano.ficha), Buffer.concat([sano.zip, Buffer.from('x')])],
      /no es el que dice/,
    ],
    ['con una ruta que sale de la carpeta', () => con(extra('../fuera.md')), /que no va/],
    [
      'con una ruta que sale, también en la ficha',
      () =>
        con(extra('juegos/../../fuera.md'), {
          archivos: { ...sano.ficha.archivos, 'juegos/../../fuera.md': 'x' },
        }),
      /no es de la biblioteca/,
    ],
    ['con una ruta entera de Windows', () => con(extra('C:/fuera.md')), /que no va/],
    ['con barras de Windows', () => con(extra('juegos\\..\\..\\fuera.md')), /que no va/],
    ['con un archivo que la ficha no nombra', () => con(extra('juegos/otra.md')), /que no va/],
    ['con un programa suelto', () => con(extra('juegos/malo.exe')), /que no va/],
    ['con algo de `.iridium/`', () => con(extra('.iridium/base.json')), /que no va/],
    ['con un enlace', () => con(zipCon(lista, (z, i) => z.writeUInt32LE(0xa1ff0000, i + 38))), /enlace/],
    ['con contraseña', () => con(zipCon(lista, (z, i) => z.writeUInt16LE(0x0801, i + 8))), /contraseña/],
    [
      'con dos nombres para el mismo',
      () => con(zipCon(lista, (z) => z.write('X', 30, 'latin1'))),
      /de dos maneras/,
    ],
    ['con un archivo dos veces', () => con(extra(A)), /dos veces/],
    ['al que le falta uno', () => con(armarZip(lista.slice(1))), /le falta/],
    ['que miente cuánto mide', () => con(bomba()), /el zip/],
    [
      'con más de lo que puede traer',
      () => con(zipCon(lista, (z, i) => z.writeUInt32LE(30 * 1024 * 1024, i + 24))),
      /demasiado/,
    ],
    ['que pesa más del tope', () => con(Buffer.alloc(21 * 1024 * 1024)), /./],
    [
      'cortado a la mitad',
      () => [textoDeFicha(sano.ficha), sano.zip.subarray(0, sano.zip.length >> 1)],
      /no es el que dice/,
    ],
    ['cortado, con la huella de lo cortado', () => con(sano.zip.subarray(0, sano.zip.length >> 1)), /el zip/],
    [
      'con otro contenido que el de la ficha',
      () => con(armarZip(lista.map((x) => ({ ...x, datos: Buffer.from('otra cosa') })))),
      /no es el que dice la ficha/,
    ],
    ['de un formato más nuevo', () => con(sano.zip, { formato: 2 }), /formato/],
    [
      'sin la huella en la ficha',
      () => [JSON.stringify({ ...sano.ficha, huella: undefined }), sano.zip],
      /huella/,
    ],
    ['con una ficha que no se entiende', () => ['<html>', sano.zip], /./],
    ['con una ficha enorme', () => [`${' '.repeat(600 * 1024)}{}`, sano.zip], /./],
  ]
  for (const [caso, hacer, motivo] of casos)
    it(`${caso}: la biblioteca y lo guardado quedan como estaban`, async () => {
      const antes = [await todo(otra.carpeta), await todo(otra.datos)]
      const [ficha, zip] = hacer()
      github.poner('biblioteca.json', ficha)
      github.poner('biblioteca.zip', zip)
      const m = await otra.ponerseAlDia()
      expect(m.tipo).toBe('error')
      expect(m.tipo === 'error' && m.motivo).toMatch(motivo)
      expect([await todo(otra.carpeta), await todo(otra.datos)]).toEqual(antes)
      expect(await readdir(base)).toEqual(['otra', 'una'])
    })
  it('el de prueba sano sí entra: los de arriba fallan por lo suyo', async () => {
    github.poner('biblioteca.json', fichaDe(sano.zip))
    github.poner('biblioteca.zip', sano.zip)
    expect(await otra.ponerseAlDia()).toMatchObject({ tipo: 'nueva' })
    expect((await otra.entradas())[A]).toContain('Dos.')
  })
  it('sin internet, o si se corta mientras baja, queda como estaba y se dice', async () => {
    await una.poner({ [A]: entrada('Mapas', 'Dos.') })
    await una.publicar()
    const antes = await todo(otra.carpeta)
    const corte = /githubusercontent/
    for (const cortar of [() => true, (p: string) => corte.test(p)]) {
      github.cortar = cortar
      expect(await otra.ponerseAlDia()).toEqual({ tipo: 'error', motivo: 'sin internet' })
      expect(await todo(otra.carpeta)).toEqual(antes)
    }
  })
  it('un zip común de otro programa, con su nota al final, se lee', () => {
    const datos = Buffer.from('hola')
    const zip = armarZip([{ ruta: A, datos }])
    zip.writeUInt16LE(4, zip.length - 2)
    expect(leerZip(Buffer.concat([zip, Buffer.from('nota')]), { archivos: 1, bytes: 9 }, () => true)).toEqual(
      [{ ruta: A, datos }],
    )
  })
})
