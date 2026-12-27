// T-376 (frentes Biblioteca y En paralelo): la biblioteca como wiki (una entrada enlaza a otra, se ve quién la nombra y
// el control marca un enlace roto) y los encargos de investigación, con su modelo, su método y siempre con evaluador.
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { abrirEntradaBiblioteca, htmlDeEntrada } from '../src/main/app/biblioteca'
import { entradasNombradas, revisarBiblioteca } from '../src/main/core/biblioteca'
import { dejar, escribirEncargos, leerEncargos, SIN_ENCARGOS } from '../src/main/core/encargos'
import { leerBorrador, mensajeDeEncargo } from '../src/main/core/encargos-textos'

const entrada = (titulo: string, cuerpo: string, clase = 'guía') =>
  `# ${titulo}\n\n**Clase:** ${clase}\n**Para:** juego · escritorio\n**Se aplica:** siempre.\n**Fuente:** propia (D-1)\n` +
  `**Revisada:** 2026-12-27\n\n${cuerpo}\n\n## Dónde buscar más\n- Algo: https://ejemplo.com\n`

const MUNDOS = entrada(
  'Mundos',
  'Lee [cómo se hace un mapa](juegos/mapas.md) y `juegos/relieve.md`. De la web: [algo](https://ejemplo.com/x.md).',
  'tema',
)
const MAPAS = entrada('Mapas y niveles', 'Parte de `juegos/mundos.md`.')
const RELIEVE = entrada('El relieve', 'Nada más.')

describe('la biblioteca como wiki', () => {
  let carpeta: string
  beforeEach(async () => {
    carpeta = await mkdtemp(join(tmpdir(), 'iridium-wiki-'))
    await mkdir(join(carpeta, 'juegos'))
    await writeFile(
      join(carpeta, 'SKILL.md'),
      '# B\n\n- `juegos/mundos.md`: a.\n- `juegos/mapas.md`: b.\n- `juegos/relieve.md`: c.\n',
    )
    await writeFile(join(carpeta, 'juegos', 'mundos.md'), MUNDOS)
    await writeFile(join(carpeta, 'juegos', 'mapas.md'), MAPAS)
    await writeFile(join(carpeta, 'juegos', 'relieve.md'), RELIEVE)
  })
  afterEach(() => rm(carpeta, { recursive: true, force: true }))

  it('una entrada nombra a otras con un enlace o con su ruta; lo de un ejemplo no cuenta', () => {
    expect(entradasNombradas(MUNDOS)).toEqual({
      rutas: ['juegos/mapas.md', 'juegos/relieve.md'],
      enlaces: ['juegos/mapas.md'],
    })
    expect(entradasNombradas('```\n[x](juegos/a.md) `juegos/b.md`\n```\nY `[x](juegos/a.md)`').rutas).toEqual(
      [],
    )
  })

  it('abierta, sus enlaces llevan a la otra entrada con su título, y dice quién la nombra', async () => {
    const m = await abrirEntradaBiblioteca(carpeta, 'juegos/mundos.md')
    if (m.tipo !== 'ok') throw new Error(m.texto)
    expect(m.html).toContain(
      '<a href="#" data-entrada="juegos/mapas.md" title="Mapas y niveles">cómo se hace un mapa</a>',
    )
    expect(m.html).toContain('<a href="#" data-entrada="juegos/relieve.md">El relieve</a>')
    expect(m.html).toContain('data-externo="https://ejemplo.com/x.md"')
    expect(m.laNombran).toEqual([{ ruta: 'juegos/mapas.md', titulo: 'Mapas y niveles' }])
    const r = await abrirEntradaBiblioteca(carpeta, 'juegos/relieve.md')
    expect(r.tipo === 'ok' && r.laNombran).toEqual([{ ruta: 'juegos/mundos.md', titulo: 'Mundos' }])
  })

  it('un enlace a una entrada que no está queda como texto y el control lo marca', () => {
    const roto = entrada('Rota', 'Mira [el agua](juegos/agua.md) y `juegos/agua.md`.')
    const html = htmlDeEntrada(roto, new Map())
    expect(html).toContain('<a>el agua</a>')
    expect(html).toContain('<code>juegos/agua.md</code>')
    expect(html).not.toContain('data-entrada')
    expect(
      revisarBiblioteca('- `juegos/rota.md`: x.\n', [{ ruta: 'juegos/rota.md', texto: roto }]).map(
        (p) => p.texto,
      ),
    ).toEqual(['enlaza a `juegos/agua.md`, que no existe: la ruta va desde la carpeta de la biblioteca'])
  })
})

describe('un encargo de investigación', () => {
  const base = {
    frente: 'mapa',
    titulo: 'Cómo se hace un mundo',
    lograr: 'Una página general',
    comprobar: 'Contesta las preguntas',
    cambia: ['docs/research/mundos.md'],
  }
  const con = (mas: Record<string, unknown>) =>
    dejar(structuredClone(SIN_ENCARGOS), leerBorrador({ ...base, ...mas }, 'D:/Alfa'), 1)

  it('se guarda con su tipo y su mensaje manda a leer el método, que está al lado de la guía', () => {
    const r = con({ tipo: 'investigacion' })
    if (!r.ok) throw new Error(r.falta.join())
    const e = leerEncargos(escribirEncargos(r.datos)).encargos[0]
    if (!e) throw new Error('no se guardó')
    expect(e.tipo).toBe('investigacion')
    expect(mensajeDeEncargo(e, { proyecto: 'D:/Alfa' })).toContain('referencias/investigar.md')
    expect(
      existsSync(join('recursos', 'plugins', 'iridium', 'skills', 'iridium', 'referencias', 'investigar.md')),
    ).toBe(true)
  })

  it('siempre lleva evaluador; los demás encargos quedan como estaban', () => {
    const r = con({ tipo: 'investigacion', sinEvaluador: 'es un documento' })
    expect(r.ok ? [] : r.falta).toEqual([
      'Una investigación siempre la mira un evaluador aparte: saca `sinEvaluador`',
    ])
    const comun = con({ sinEvaluador: 'es un documento', tipo: 'otra cosa' })
    if (!comun.ok) throw new Error(comun.falta.join())
    const e = comun.datos.encargos[0]
    expect(e?.tipo).toBeUndefined()
    expect(e && mensajeDeEncargo(e, { proyecto: 'D:/Alfa' })).not.toContain('investigar.md')
  })
})
