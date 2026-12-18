// T-283: «Enlaces», el plugin de Iridium que anota los enlaces que se copian mientras su sección está a la vista. Su
// ficha carga como la lee Iridium (con el portapapeles y el navegador) y lo que no dibuja (`logica.js`) saca las
// direcciones de lo copiado, no repite, las acomoda, filtra y cuenta por proyecto.
import { readFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { describe, expect, it } from 'vitest'
import { leerFicha, pideDe } from '../src/compartido/plugins'

interface Enlace {
  id: string
  url: string
  cuando: number
  visto: boolean
  destino: string
  nota: string
}
interface Logica {
  direccionesDe(t: unknown): string[]
  clave(u: string): string
  sumar(l: Enlace[], u: string[], ahora?: number): { lista: Enlace[]; nuevas: Enlace[]; repetidas: string[] }
  partes(u: string): { sitio: string; resto: string }
  filtrar(l: Enlace[], estado: string, destino: string): Enlace[]
  destinosConCuenta(l: Enlace[], d: string[]): [string, number][]
  hace(c: number, ahora?: number): string
  resumenesDe(t: string): Map<string, { resumen: string; etiquetas: string[]; destino?: string }>
  aplicarDestinos(
    l: (Enlace & { sugerido?: string })[],
    r: Map<string, { destino?: string }>,
  ): { lista: (Enlace & { sugerido?: string })[]; cambiados: number }
  tonoDe(e: string): number
  TONOS: number
}

// Por su ruta en el disco: es el archivo que carga Iridium, sin tipos.
const logica = async () =>
  (await import(
    /* @vite-ignore */ pathToFileURL(resolve('.iridium', 'plugins', 'enlaces', 'logica.js')).href
  )) as Logica

describe('«Enlaces», el plugin que anota lo que copiás (T-283)', () => {
  it('la ficha carga y pide el portapapeles, el navegador y solo leer su ficha y los resúmenes de la IA', async () => {
    const f = leerFicha(await readFile(join('.iridium', 'plugins', 'enlaces', 'plugin.json'), 'utf8'))
    expect(f.tipo).toBe('ok')
    if (f.tipo !== 'ok') return
    expect(f.ficha.vista).toBe('propia')
    expect(pideDe(f.ficha)).toMatchObject({
      portapapeles: true,
      navegador: true,
      acceso: 'proyecto',
      lee: ['.proyecto.json', '.iridium/plugins/enlaces/resumenes.json'],
      red: [],
    })
  })

  it('saca las direcciones de lo copiado: varias, sin repetir, sin la puntuación de la frase', async () => {
    const { direccionesDe } = await logica()
    expect(direccionesDe('https://ejemplo.org/a')).toEqual(['https://ejemplo.org/a'])
    expect(
      direccionesDe(
        'Mirá https://a.org/x, y (también https://b.org/y). Otra: http://a.org/x/ y "https://c.org/z?q=1"',
      ),
    ).toEqual(['https://a.org/x', 'https://b.org/y', 'https://c.org/z?q=1'])
    // Un paréntesis que es de la dirección se queda.
    expect(direccionesDe('https://es.wikipedia.org/wiki/Iridio_(elemento)')).toEqual([
      'https://es.wikipedia.org/wiki/Iridio_(elemento)',
    ])
    expect(direccionesDe('un texto sin enlaces')).toEqual([])
    expect(direccionesDe('')).toEqual([])
    expect(direccionesDe(null)).toEqual([])
  })

  it('suma lo nuevo arriba y no repite lo que ya estaba (la barra del final o el dominio en mayúsculas)', async () => {
    const { sumar } = await logica()
    const a = sumar([], ['https://a.org/1'], 1000)
    expect(a.lista.map((e) => e.url)).toEqual(['https://a.org/1'])
    expect(a.lista[0]).toMatchObject({ visto: false, destino: '', nota: '', cuando: 1000 })
    const b = sumar(a.lista, ['https://A.org/1/', 'https://b.org/2', 'https://c.org/3'], 2000)
    expect(b.repetidas).toEqual(['https://A.org/1/'])
    // Copiados juntos, quedan en su orden; la tanda nueva va arriba.
    expect(b.lista.map((e) => e.url)).toEqual(['https://c.org/3', 'https://b.org/2', 'https://a.org/1'])
    expect(new Set(b.lista.map((e) => e.id)).size).toBe(3)
  })

  it('cómo se lee una dirección: el sitio sin «www.» y lo que sigue', async () => {
    const { partes } = await logica()
    expect(partes('https://www.github.com/alfa/beta/')).toEqual({ sitio: 'github.com', resto: '/alfa/beta' })
    expect(partes('https://ejemplo.org')).toEqual({ sitio: 'ejemplo.org', resto: '' })
    expect(partes('https://ejemplo.org/a%20b?x=1')).toEqual({ sitio: 'ejemplo.org', resto: '/a b?x=1' })
  })

  it('filtra por visto y por proyecto, y cuenta cada proyecto con «sin clasificar» primero', async () => {
    const { filtrar, destinosConCuenta } = await logica()
    const e = (url: string, visto: boolean, destino: string): Enlace => ({
      id: url,
      url,
      cuando: 0,
      visto,
      destino,
      nota: '',
    })
    const l = [e('1', false, ''), e('2', true, 'Beta'), e('3', false, 'Alfa'), e('4', true, 'Alfa')]
    expect(filtrar(l, 'por-ver', '*').map((x) => x.id)).toEqual(['1', '3'])
    expect(filtrar(l, 'vistos', 'Alfa').map((x) => x.id)).toEqual(['4'])
    expect(filtrar(l, 'todos', '').map((x) => x.id)).toEqual(['1'])
    expect(destinosConCuenta(l, ['Gamma', 'Alfa'])).toEqual([
      ['', 1],
      ['Alfa', 2],
      ['Beta', 1],
      ['Gamma', 0],
    ])
  })

  it('«hace 5 min» y los demás', async () => {
    const { hace } = await logica()
    const ahora = Date.UTC(2026, 11, 17, 12)
    expect(hace(ahora - 10_000, ahora)).toBe('recién')
    expect(hace(ahora - 5 * 60_000, ahora)).toBe('hace 5 min')
    expect(hace(ahora - 3 * 3600_000, ahora)).toBe('hace 3 h')
    expect(hace(ahora - 24 * 3600_000, ahora)).toBe('ayer')
    expect(hace(ahora - 3 * 24 * 3600_000, ahora)).toBe('hace 3 días')
  })

  it('los resúmenes de la IA se encuentran por la dirección aunque cambie la barra o http; lo roto no rompe', async () => {
    const { resumenesDe, clave } = await logica()
    const m = resumenesDe(
      JSON.stringify({
        version: 1,
        enlaces: {
          'https://a.org/x/': { resumen: ' Una app de notas. ', etiquetas: ['notas', 3, ''] },
          'https://b.org/y': { resumen: '' },
          'https://c.org/z': 'no',
        },
      }),
    )
    expect([...m.keys()]).toEqual([clave('http://a.org/x')])
    expect(m.get(clave('http://a.org/x'))).toEqual({ resumen: 'Una app de notas.', etiquetas: ['notas'] })
    expect(resumenesDe('{roto').size).toBe(0)
    expect(resumenesDe('null').size).toBe(0)
  })

  it('el proyecto que propone la IA va solo a los enlaces sin clasificar, una vez: lo que elige el usuario manda', async () => {
    const { resumenesDe, aplicarDestinos } = await logica()
    const r = resumenesDe(
      JSON.stringify({
        enlaces: {
          'https://a.org/1': { resumen: 'Uno.', destino: ' Alfa ' },
          'https://a.org/2': { resumen: 'Dos.', destino: 'Alfa' },
          'https://a.org/3': { resumen: 'Tres.', destino: '' },
        },
      }),
    )
    expect(r.get('a.org/1')?.destino).toBe('Alfa')
    expect(r.get('a.org/3')).toEqual({ resumen: 'Tres.', etiquetas: [] })
    const e = (url: string, destino = '') => ({ id: url, url, cuando: 0, visto: false, destino, nota: '' })
    const { lista, cambiados } = aplicarDestinos(
      [e('http://a.org/1/'), e('https://a.org/2', 'Beta'), e('https://a.org/3')],
      r,
    )
    expect(cambiados).toBe(1)
    expect(lista.map((x) => x.destino)).toEqual(['Alfa', 'Beta', ''])
    // El usuario lo saca: no vuelve. Si la IA propone otro, sí.
    const sacado = lista.slice(0, 1).map((x) => ({ ...x, destino: '' }))
    expect(aplicarDestinos(sacado, r).cambiados).toBe(0)
    const otro = resumenesDe(
      JSON.stringify({ enlaces: { 'https://a.org/1': { resumen: 'Uno.', destino: 'Gamma' } } }),
    )
    expect(aplicarDestinos(sacado, otro).lista[0]?.destino).toBe('Gamma')
  })

  it('cada etiqueta tiene siempre el mismo color, y las distintas se reparten los colores', async () => {
    const { tonoDe, TONOS } = await logica()
    expect(tonoDe('notas')).toBe(tonoDe(' Notas '))
    const tonos = ['notas', 'ia', 'diseño', 'video', 'github', 'curso', 'local', 'gratis'].map(tonoDe)
    for (const t of tonos) expect(t >= 0 && t < TONOS && Number.isInteger(t)).toBe(true)
    expect(new Set(tonos).size).toBeGreaterThan(3)
  })
})
