// Frente Biblioteca (D-216, D-228, PL-I3): la skill `biblioteca` del complemento de Iridium, con su índice y una entrada
// por tema. Cada entrada dice su clase, para qué proyectos vale, cuándo se aplica, su fuente y cuándo se revisó; el
// índice nombra todas y ninguna de más; el framework la nombra donde se usa. El control lo marca (D-086).
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  entradasDelIndice,
  leerEntrada,
  problemaDePara,
  revisarBiblioteca,
} from '../src/main/core/biblioteca'
import { correrControl } from '../src/main/core/control'

const SKILLS = join('recursos', 'plugins', 'iridium', 'skills')
const MARCO = join(SKILLS, 'iridium')
const BIBLIOTECA = join(SKILLS, 'biblioteca')

function mds(dir: string): string[] {
  return readdirSync(dir).flatMap((a) => {
    const ruta = join(dir, a)
    return statSync(ruta).isDirectory() ? mds(ruta) : ruta.endsWith('.md') ? [ruta] : []
  })
}

const entradasReales = mds(BIBLIOTECA)
  .map((r) => ({ ruta: relative(BIBLIOTECA, r).replace(/\\/g, '/'), texto: readFileSync(r, 'utf8') }))
  .filter((e) => e.ruta !== 'SKILL.md')
const indiceReal = readFileSync(join(BIBLIOTECA, 'SKILL.md'), 'utf8')

const buena = (clase = 'guía', extra = '') =>
  [
    '# Una entrada',
    '',
    `**Clase:** ${clase}`,
    '**Para:** app, herramienta · escritorio (Electron), página',
    '**Se aplica:** siempre.',
    '**Fuente:** propia (D-1)',
    '**Revisada:** 2026-12-02',
    '',
    extra,
    '## Dónde buscar más',
    '- Algo: https://ejemplo.com',
  ].join('\n')
const INDICE = '# Índice\n\n- `diseno/una.md`: qué resuelve. Todos.\n'
const textos = (e: { ruta: string; texto: string }[], indice: string | null = INDICE) =>
  revisarBiblioteca(indice, e).map((p) => `${p.archivo}${p.linea ? `:${p.linea}` : ''} ${p.texto}`)

describe('la biblioteca de Iridium', () => {
  it('es una skill del complemento, con su nombre y para qué sirve', () => {
    // En una copia en paralelo nueva, git lo escribe con CRLF (core.autocrlf).
    expect(indiceReal).toMatch(/^---\r?\nname: biblioteca\r?\ndescription: \S/)
    expect(indiceReal).toContain('antes de armar las pruebas')
  })

  it('trae las cuatro recetas, la dirección, el repaso de las maquetas y dónde buscar, sin nada mal escrito', () => {
    expect(entradasReales.map((e) => e.ruta).sort()).toEqual([
      'diseno/direccion.md',
      'diseno/repaso-de-maquetas.md',
      'fuentes/donde-buscar.md',
      'recetas/actualizacion-en-esta-pc.md',
      'recetas/actualizacion-sola.md',
      'recetas/apk-al-celular.md',
      'recetas/pruebas-sin-ventanas.md',
    ])
    expect(revisarBiblioteca(indiceReal, entradasReales)).toEqual([])
  })

  it('las recetas siguen diciendo cuándo se aplican y cómo se prueban', () => {
    for (const e of entradasReales.filter((x) => x.ruta.startsWith('recetas/'))) {
      expect(leerEntrada(e.texto).clase).toBe('receta')
      expect(e.texto).toContain('## Cómo se prueba')
    }
  })

  it('el repaso de las maquetas se mudó entero, con su fuente y su licencia', () => {
    const repaso = entradasReales.find((e) => e.ruta === 'diseno/repaso-de-maquetas.md')?.texto ?? ''
    for (const parte of [
      'Lo que sobra',
      'El ruido',
      'Los textos',
      'La letra',
      'Los espacios',
      'El piso',
      'El movimiento',
      'Lo que no va',
    ])
      expect(repaso).toContain(`- **${parte}:**`)
    expect(leerEntrada(repaso).fuente).toMatch(/impeccable.*licencia Apache 2\.0/)
  })

  // D-369: las guías de diseño, primera tanda. Que no se pierda lo que se sumó al mejorarlas.
  it('la guía de dirección pide alejarse de lo de siempre, a distancias distintas y con las tres preguntas', () => {
    const dir = entradasReales.find((e) => e.ruta === 'diseno/direccion.md')?.texto ?? ''
    expect(leerEntrada(dir).clase).toBe('guía')
    for (const titulo of [
      '## Antes de proponer',
      '## Las dos o tres direcciones',
      '## Las tres preguntas antes de mostrar',
    ])
      expect(dir).toContain(titulo)
    expect(dir).toMatch(/Nombrá lo de siempre/)
    expect(dir).toMatch(/cerca de lo habitual.*en el borde.*audaz/)
    expect(leerEntrada(dir).fuente).toMatch(/licencia MIT.*licencia Apache 2\.0/)
  })

  it('el repaso mide el contraste en los tokens, arregla en el sistema y pide menos movimiento', () => {
    const repaso = entradasReales.find((e) => e.ruta === 'diseno/repaso-de-maquetas.md')?.texto ?? ''
    expect(repaso).toMatch(/al escribir `tokens\.css`/)
    expect(repaso).toContain('concéntricas')
    expect(repaso).toContain('Se arregla en el sistema, no en la pantalla')
    expect(repaso).toContain('prefers-reduced-motion')
    expect(repaso).toContain('tres veces por segundo')
  })

  it('dónde buscar tiene diseño, con lo de la nube marcado', () => {
    const fuentes = entradasReales.find((e) => e.ruta === 'fuentes/donde-buscar.md')?.texto ?? ''
    const diseno = fuentes.split('## Diseño')[1]?.split(/\r?\n## /)[0] ?? ''
    expect(diseno).toContain('designsystemgallery.com')
    expect(diseno).toContain('(nube)')
  })
})

describe('el control de la biblioteca', () => {
  it('una entrada bien escrita no tiene avisos', () => {
    expect(textos([{ ruta: 'diseno/una.md', texto: buena() }])).toEqual([])
  })

  it('marca los datos que faltan, una clase desconocida y una fecha mal escrita', () => {
    const t = buena()
      .replace('**Fuente:** propia (D-1)\n', '')
      .replace('guía', 'truco')
      .replace('2026-12-02', 'ayer')
    expect(textos([{ ruta: 'diseno/una.md', texto: t }])).toEqual([
      'diseno/una.md faltan sus datos de arriba: **Fuente:**',
      'diseno/una.md **Clase:** es `receta`, `guía`, `catálogo`, `fuentes`, no «truco»',
      'diseno/una.md **Revisada:** es una fecha AAAA-MM-DD que existe, no «ayer»',
    ])
  })

  it('una fecha bien escrita que no existe también se marca (paso 8)', () => {
    const t = buena().replace('2026-12-02', '2026-13-45')
    expect(textos([{ ruta: 'diseno/una.md', texto: t }])).toEqual([
      'diseno/una.md **Revisada:** es una fecha AAAA-MM-DD que existe, no «2026-13-45»',
    ])
    expect(
      textos([{ ruta: 'diseno/una.md', texto: buena().replace('2026-12-02', '2026-02-29') }]),
    ).toHaveLength(1)
    expect(textos([{ ruta: 'diseno/una.md', texto: buena().replace('2026-12-02', '2028-02-29') }])).toEqual(
      [],
    )
  })

  it('una entrada guardada con BOM (el Bloc de notas) se lee igual (paso 8)', () => {
    expect(textos([{ ruta: 'diseno/una.md', texto: String.fromCharCode(0xfeff) + buena() }])).toEqual([])
  })

  it('una receta sin Cómo se prueba, una entrada sin Dónde buscar más y lo de afuera sin licencia', () => {
    const receta = buena('receta').replace('**Fuente:** propia (D-1)', '**Fuente:** https://ejemplo.com')
    const sinEnlaces = buena().replace(/## Dónde buscar más[\s\S]*$/, '')
    expect(textos([{ ruta: 'diseno/una.md', texto: receta }])).toEqual([
      'diseno/una.md **Fuente:** es `propia` (con su D-n) o lo de afuera con su enlace y su licencia',
      'diseno/una.md una receta lleva `## Cómo se prueba`',
    ])
    expect(textos([{ ruta: 'diseno/una.md', texto: sinEnlaces }])).toEqual([
      'diseno/una.md termina con `## Dónde buscar más` y de uno a tres enlaces',
    ])
    const fuentes = buena('fuentes').replace(/## Dónde buscar más[\s\S]*$/, '')
    expect(textos([{ ruta: 'fuentes/una.md', texto: fuentes }], '- `fuentes/una.md`: x.')).toEqual([])
  })

  it('Para: todos o los tipos, y después cómo corre', () => {
    expect(problemaDePara('todos')).toBeNull()
    expect(problemaDePara('app, juego · consola, página (sin servidor)')).toBeNull()
    expect(problemaDePara('escritorio (Electron)')).toMatch(/empieza con `todos` o con los tipos/)
    expect(problemaDePara('app · móvil')).toMatch(/no «móvil»/)
  })

  it('el índice que nombra de más o de menos, una entrada fuera de un área y una que creció de más', () => {
    const larga = `${buena()}\n${'línea\n'.repeat(300)}`
    expect(
      textos([
        { ruta: 'diseno/otra.md', texto: buena() },
        { ruta: 'suelta.md', texto: buena() },
        { ruta: 'varios/x.md', texto: buena() },
      ]),
    ).toEqual([
      'suelta.md la entrada va en la carpeta de su área (recetas, diseno, desarrollo, juegos, fuentes)',
      'varios/x.md la entrada va en la carpeta de su área (recetas, diseno, desarrollo, juegos, fuentes)',
      'SKILL.md:3 nombra `diseno/una.md`, que no existe',
      'SKILL.md no nombra `diseno/otra.md`: cada entrada lleva su línea',
      'SKILL.md no nombra `suelta.md`: cada entrada lleva su línea',
      'SKILL.md no nombra `varios/x.md`: cada entrada lleva su línea',
    ])
    expect(textos([{ ruta: 'diseno/una.md', texto: larga }])).toEqual([
      'diseno/una.md tiene 312 líneas; con más de 300, se parte en dos',
    ])
    expect(textos([], null)).toEqual(['SKILL.md falta el índice de la biblioteca'])
  })

  it('el índice cuenta solo las líneas de lista que empiezan con un archivo', () => {
    expect(
      entradasDelIndice('- `recetas/a.md`: x\n  - `recetas/b.md`\nTexto `diseno/c.md`').map((e) => e.archivo),
    ).toEqual(['recetas/a.md'])
  })

  it('corre en el control, con la ruta del repo, solo donde está la biblioteca', () => {
    const base = { estados: [], trabajo: null, respuestas: new Map(), documentos: [], frentes: [] }
    expect(correrControl(base).filter((a) => a.regla === 'biblioteca')).toEqual([])
    const avisos = correrControl({ ...base, biblioteca: { indice: INDICE, entradas: [] } }).filter(
      (a) => a.regla === 'biblioteca',
    )
    expect(avisos).toEqual([
      {
        regla: 'biblioteca',
        archivo: 'recursos/plugins/iridium/skills/biblioteca/SKILL.md',
        linea: 3,
        texto: 'nombra `diseno/una.md`, que no existe',
      },
    ])
  })
})

describe('el framework apunta a la biblioteca', () => {
  const skill = readFileSync(join(MARCO, 'SKILL.md'), 'utf8')

  it('SKILL.md › La biblioteca dice cuándo mirarla y ya no lista las recetas', () => {
    expect(skill).toContain('## La biblioteca')
    expect(skill).not.toContain('## Las recetas')
    expect(existsSync(join(MARCO, 'recetas'))).toBe(false)
  })

  it('lo que el framework cita de la biblioteca existe', () => {
    const citas = mds(MARCO)
      .filter((a) => !a.endsWith('novedades.md')) // las novedades viejas son historia
      .flatMap((a) => [
        ...readFileSync(a, 'utf8').matchAll(
          /`(?:\.\.\/biblioteca\/)?((?:recetas|diseno|desarrollo|juegos|fuentes)\/[\w-]+\.md)`/g,
        ),
      ])
      .map((m) => m[1] ?? '')
    expect(citas.length).toBeGreaterThan(0)
    for (const c of citas) expect(existsSync(join(BIBLIOTECA, c)), c).toBe(true)
  })

  it('los hitos 4 y 6 mandan a la guía de dirección, y el 6 trae el movimiento en el sistema', () => {
    const ux = readFileSync(join(MARCO, 'referencias', '04-ux.md'), 'utf8')
    const ui = readFileSync(join(MARCO, 'referencias', '06-ui.md'), 'utf8')
    expect(ux).toContain('`../biblioteca/diseno/direccion.md`')
    expect(ui).toContain('`../biblioteca/diseno/direccion.md`')
    expect(ui).toContain('**Movimiento.**')
    expect(ui).toMatch(/`--dur-<uso>`/)
    expect(ui).toContain('prefers-reduced-motion: reduce')
    expect(ui).toContain('- [ ] Movimiento con sus tokens')
  })

  it('06-ui.md deja el repaso en la biblioteca y conserva la sección que citan los demás', () => {
    const ui = readFileSync(join(MARCO, 'referencias', '06-ui.md'), 'utf8')
    expect(ui).toContain('## Repaso antes de mostrar una maqueta')
    expect(ui).toContain('`../biblioteca/diseno/repaso-de-maquetas.md`')
    expect(ui).not.toContain('- **Lo que sobra:**')
  })

  it('el armado lleva el complemento entero, con la biblioteca', () => {
    expect(readFileSync(join('tools', 'armar-plugins.mjs'), 'utf8')).toContain(
      "join('recursos', 'plugins', 'iridium')",
    )
  })
})
