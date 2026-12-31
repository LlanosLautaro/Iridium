// Frente Biblioteca (D-216, D-228, D-429, PL-I3, PL-I23): las entradas que viajan con la app (`recursos/biblioteca`), una
// por tema, y la skill `biblioteca`, que es la puerta. Cada entrada dice su línea del índice, su clase, para qué
// proyectos vale, cuándo se aplica, su fuente y cuándo se revisó; el framework la nombra donde se usa. El control lo
// marca (D-086).
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { basename, join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  enOrden,
  leerEntrada,
  ORDEN_DE_ENTRADAS,
  problemaDePara,
  revisarBiblioteca,
} from '../src/main/core/biblioteca'
import { correrControl } from '../src/main/core/control'
import {
  buscarEntradas,
  type ContextoMcp,
  type EntradaParaIa,
  puedenFaltar,
  responderMensaje,
  valePara,
} from '../src/main/core/mcp-iridium'

const SKILLS = join('recursos', 'plugins', 'iridium', 'skills')
const MARCO = join(SKILLS, 'iridium')
const BIBLIOTECA = join('recursos', 'biblioteca')

function mds(dir: string): string[] {
  return readdirSync(dir).flatMap((a) => {
    const ruta = join(dir, a)
    return statSync(ruta).isDirectory() ? mds(ruta) : ruta.endsWith('.md') ? [ruta] : []
  })
}

const entradasReales = mds(BIBLIOTECA).map((r) => ({
  ruta: relative(BIBLIOTECA, r).replace(/\\/g, '/'),
  texto: readFileSync(r, 'utf8'),
}))
const puerta = readFileSync(join(SKILLS, 'biblioteca', 'SKILL.md'), 'utf8')

function todos(dir: string): string[] {
  return readdirSync(dir).flatMap((a) => {
    const ruta = join(dir, a)
    return statSync(ruta).isDirectory() ? todos(ruta) : [ruta]
  })
}
/** Los archivos de las entradas (los `.css` de un catálogo), con la ruta relativa a la biblioteca. */
const archivosReales = todos(BIBLIOTECA)
  .filter((r) => !r.endsWith('.md'))
  .map((r) => relative(BIBLIOTECA, r).replace(/\\/g, '/'))
const leer = (ruta: string) => readFileSync(join(BIBLIOTECA, ruta), 'utf8')
/** Las que entraron con `biblioteca_guardar` después del primer Publicar: tienen su lugar en el orden y no están acá (D-451). */
const SOLO_EN_LA_CARPETA = ['juegos/mundos-arruinados.md', 'juegos/movilidad-primera-persona.md', 'juegos/velocidad-de-disparo.md']

const buena = (clase = 'guía', extra = '') =>
  [
    '# Una entrada',
    '',
    '**Resumen:** qué resuelve. Todos.',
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
const textos = (e: { ruta: string; texto: string }[]) =>
  revisarBiblioteca(e).map((p) => `${p.archivo}${p.linea ? `:${p.linea}` : ''} ${p.texto}`)

describe('la biblioteca de Iridium', () => {
  it('la skill es la puerta: su nombre, cuándo mirarla, el conector, la carpeta y cómo es una entrada', () => {
    // En una copia en paralelo nueva, git lo escribe con CRLF (core.autocrlf).
    expect(puerta).toMatch(/^---\r?\nname: biblioteca\r?\ndescription: \S/)
    for (const dice of [
      'antes de armar las pruebas',
      '`biblioteca_buscar`',
      '`biblioteca_leer`',
      '`IRIDIUM_CARPETA_BIBLIOTECA`',
      '## Cómo es una entrada',
      '**Resumen:**',
    ])
      expect(puerta).toContain(dice)
    // Corta, y sin ninguna entrada al lado: se quedarían viejas.
    expect(puerta.length).toBeLessThan(8000)
    expect(readdirSync(join(SKILLS, 'biblioteca'))).toEqual(['SKILL.md'])
  })

  it('el índice se arma con el Resumen de cada una, en un orden que nombra solo entradas que están', () => {
    for (const e of entradasReales) expect(leerEntrada(e.texto).resumen, e.ruta).toMatch(/\S{3}/)
    const rutas = entradasReales.map((e) => e.ruta)
    for (const r of SOLO_EN_LA_CARPETA) expect(rutas).not.toContain(r)
    for (const r of ORDEN_DE_ENTRADAS) expect([...rutas, ...SOLO_EN_LA_CARPETA]).toContain(r)
    expect(new Set(ORDEN_DE_ENTRADAS).size).toBe(ORDEN_DE_ENTRADAS.length)
    const mezcladas = ['juegos/zeta.md', 'varios/x.md', 'juegos/motor.md', 'recetas/b.md', 'juegos/alfa.md']
    expect(enOrden(mezcladas.map((ruta) => ({ ruta }))).map((e) => e.ruta)).toEqual([
      'recetas/b.md',
      'juegos/motor.md',
      'juegos/alfa.md',
      'juegos/zeta.md',
      'varios/x.md',
    ])
  })

  it('trae las recetas, las guías de diseño, la parte de juegos y dónde buscar, sin nada mal escrito', () => {
    // Las que cita el código o el framework; la biblioteca crece sin tocar esta lista (T-377).
    const base = [
      'diseno/direccion.md',
      'diseno/estilos.md',
      'diseno/movimiento.md',
      'diseno/repaso-de-maquetas.md',
      'fuentes/donde-buscar.md',
      'juegos/arte.md',
      'juegos/borrador-jugable.md',
      'juegos/esqueletos-y-animaciones.md',
      'juegos/fluidez-y-guardado.md',
      'juegos/generar-mundos.md',
      'juegos/historia-y-personajes.md',
      'juegos/impacto-de-balas-y-golpes.md',
      'juegos/manos-y-armas.md',
      'juegos/mapas.md',
      'juegos/motor.md',
      'juegos/mundo.md',
      'juegos/mundos.md',
      'juegos/pruebas-de-un-juego.md',
      'juegos/sonido-y-tension.md',
      'juegos/sonidos-realistas.md',
      'recetas/actualizacion-en-esta-pc.md',
      'recetas/actualizacion-sola.md',
      'recetas/apk-al-celular.md',
      'recetas/pruebas-sin-ventanas.md',
    ]
    expect(entradasReales.map((e) => e.ruta)).toEqual(expect.arrayContaining(base))
    const conTexto = archivosReales.map((ruta) => ({ ruta, texto: leer(ruta) }))
    expect(revisarBiblioteca(entradasReales, conTexto)).toEqual([])
  })

  it('un archivo de una entrada va en la carpeta con su nombre y la entrada lo nombra (D-370)', () => {
    const catalogo = (extra: string) => ({ ruta: 'diseno/una.md', texto: buena('catálogo', extra) })
    const con = (texto: string, archivos: string[]) =>
      revisarBiblioteca([catalogo(texto)], archivos).map((p) => `${p.archivo} ${p.texto}`)
    expect(con('El archivo: `diseno/una/azul.css`.\n', ['diseno/una/azul.css'])).toEqual([])
    expect(con('', ['diseno/una/azul.css'])).toEqual([
      'diseno/una.md no nombra `diseno/una/azul.css`, que está en su carpeta: cada archivo se nombra en su entrada, con su ruta',
    ])
    expect(con('El archivo: `diseno/una/rojo.css`.\n', [])).toEqual([
      'diseno/una.md nombra `diseno/una/rojo.css`, que no existe',
    ])
    for (const suelto of ['diseno/azul.css', 'diseno/otra/azul.css', 'diseno/una/mas/azul.css', 'azul.css'])
      expect(con('', [suelto]).join('\n'), suelto).toContain('va en la carpeta con el nombre de su entrada')
  })

  it('un archivo de un catálogo que no se puede mostrar lo dice su entrada', () => {
    const ruta = 'diseno/una/azul.css'
    const con = (texto: string) =>
      revisarBiblioteca(
        [{ ruta: 'diseno/una.md', texto: buena('catálogo', `El archivo: \`${ruta}\`.\n`) }],
        [{ ruta, texto }],
      ).map((p) => `${p.archivo} ${p.texto}`)
    expect(
      con('/* Azul: frío. */\n:root {\n  --fondo: #001; /* una { suelta en un comentario */\n}\n'),
    ).toEqual([])
    expect(con('/* MV-1 · Azul\n   Grupo: movimiento */\n.azul { color: var(--acento); }')).toEqual([])
    expect(con('').join()).toContain('diseno/una.md `diseno/una/azul.css` no se puede mostrar')
    expect(con('.azul { color: red; }').join()).toContain('no se puede mostrar')
    expect(con(':root {\n  --fondo: #001;\n').join()).toContain('una llave sin cerrar')
  })

  it('el catálogo de estilos trae los cuatro de la primera tanda, con las mismas variables y su uso (D-369)', () => {
    const estilos = ['negro-de-instrumento', 'vidrio-esmerilado', 'papel-y-tinta', 'consola-de-pelicula']
    expect(archivosReales.filter((a) => a.startsWith('diseno/estilos/')).sort()).toEqual(
      estilos.map((e) => `diseno/estilos/${e}.css`).sort(),
    )
    const variables = (t: string) => [...t.matchAll(/^\s*(--[\w-]+):/gm)].map((m) => m[1])
    const negro = leer('diseno/estilos/negro-de-instrumento.css')
    for (const e of estilos) {
      const t = leer(`diseno/estilos/${e}.css`)
      // Como una dirección: la frase en la primera línea y cada variable con su uso.
      expect(t, e).toMatch(/^\/\* \S.*\*\/\r?\n:root \{/)
      expect(variables(t), e).toEqual(variables(negro))
      for (const l of t.split(/\r?\n/).filter((x) => /^\s*--/.test(x)))
        expect(l, `${e}: ${l}`).toMatch(/;\s*\/\* \S.*\*\/$/)
    }
    expect(variables(negro)).toEqual(
      expect.arrayContaining(['--acento', '--dur-pulso', '--dur-vuelta', '--sale']),
    )
  })

  it('cada estilo pasa AA con su texto sobre su fondo y su superficie, y con la letra del principal', () => {
    const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
    const color = (t: string, v: string) => new RegExp(`${v}:\\s*([^;]+);`).exec(t)?.[1]?.trim() ?? ''
    const rgba = (c: string, base: number[]) => {
      const m = /rgba\(([^)]+)\)/.exec(c)
      if (!m) return hex(c)
      const [r = 0, g = 0, b = 0, a = 1] = (m[1] ?? '').split(',').map(Number)
      return [r, g, b].map((x, i) => x * a + (base[i] ?? 0) * (1 - a))
    }
    const lum = (rgb: number[]) => {
      const [r = 0, g = 0, b = 0] = rgb.map((v) => {
        const x = v / 255
        return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4
      })
      return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }
    const contraste = (a: number[], b: number[]) => {
      const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p)
      return ((x ?? 0) + 0.05) / ((y ?? 0) + 0.05)
    }
    for (const a of archivosReales.filter((x) => x.startsWith('diseno/estilos/'))) {
      const t = leer(a)
      const fondo = hex(color(t, '--fondo'))
      // El vidrio, además, sobre la mancha más clara de su fondo.
      const fondos = [
        fondo,
        ...[...color(t, '--fondo-imagen').matchAll(/#[0-9a-f]{6}/gi)].map((m) => hex(m[0])),
      ]
      for (const base of fondos) {
        const superficie = rgba(color(t, '--superficie'), base)
        for (const v of ['--texto', '--texto-2', '--texto-3', '--error']) {
          expect(contraste(hex(color(t, v)), base), `${a} ${v} sobre el fondo`).toBeGreaterThanOrEqual(4.5)
          expect(
            contraste(hex(color(t, v)), superficie),
            `${a} ${v} sobre la superficie`,
          ).toBeGreaterThanOrEqual(4.5)
        }
      }
      expect(
        contraste(hex(color(t, '--sobre-principal')), hex(color(t, '--principal'))),
        a,
      ).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('el catálogo de movimiento trae los seis, cada uno con su ficha, sin colores escritos y con su versión quieta', () => {
    const seis = [
      'pulso',
      'brillo',
      'luz-que-cruza',
      'entrada-escalonada',
      'barrido-de-radar',
      'datos-que-corren',
    ]
    expect(archivosReales.filter((a) => a.startsWith('diseno/movimiento/')).sort()).toEqual(
      seis.map((m) => `diseno/movimiento/${m}.css`).sort(),
    )
    for (const m of seis) {
      const t = leer(`diseno/movimiento/${m}.css`)
      expect(t, m).toMatch(/^\/\* MV-\d+ · \S/)
      for (const campo of ['Grupo:', 'Para qué:', 'Estados:']) expect(t, m).toContain(campo)
      expect(t, m).toMatch(/Estados:.*quieta/)
      expect(t, m).toContain('@media (prefers-reduced-motion: reduce)')
      // Como en piezas.css: los colores y las duraciones salen de los tokens.
      expect(t, m).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(/i)
      expect(t, m).not.toMatch(/\b\d+m?s\b/)
    }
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

  // T-149, D-399: la parte de juegos; T-364 le sumó los mapas y los esqueletos; T-370, los sonidos realistas; T-371, los impactos; T-361, las manos y las armas, y generar mundos.
  it('las entradas de juegos son solo para juegos y se citan entre ellas sin rutas rotas', () => {
    const juegos = entradasReales.filter((e) => e.ruta.startsWith('juegos/'))
    expect(juegos.length).toBeGreaterThanOrEqual(15)
    const rutas = new Set(entradasReales.map((e) => e.ruta))
    for (const e of juegos) {
      expect(leerEntrada(e.texto).para, e.ruta).toMatch(/^juego · /)
      for (const m of e.texto.matchAll(/`((?:recetas|diseno|desarrollo|juegos|fuentes)\/[\w-]+\.md)`/g))
        expect(rutas.has(m[1] ?? ''), `${e.ruta} cita ${m[1]}`).toBe(true)
    }
  })

  it('en un proyecto de tipo juego, el conector encuentra cada tema en su entrada', () => {
    const entradas = entradasReales.map((e) => {
      const { titulo, clase, para, seAplica, resumen } = leerEntrada(e.texto)
      return { ruta: e.ruta, titulo: titulo ?? '', clase, para, seAplica, resumen, texto: e.texto }
    })
    const primera = (texto: string) =>
      buscarEntradas(
        entradas.filter((e) => valePara(e.para, 'juego')),
        texto,
      ).map((e) => e.ruta)
    expect(primera('motor')).toContain('juegos/motor.md')
    expect(primera('historia')[0]).toBe('juegos/historia-y-personajes.md')
    expect(primera('mundo')).toContain('juegos/mundo.md')
    expect(primera('mapa')).toContain('juegos/mapas.md')
    expect(primera('esqueleto')[0]).toBe('juegos/esqueletos-y-animaciones.md')
    expect(primera('animaciones')).toContain('juegos/esqueletos-y-animaciones.md')
    expect(primera('sonido')).toContain('juegos/sonido-y-tension.md')
    expect(primera('sonidos realistas')[0]).toBe('juegos/sonidos-realistas.md')
    expect(primera('disparo')).toContain('juegos/sonidos-realistas.md')
    expect(primera('balas')[0]).toBe('juegos/impacto-de-balas-y-golpes.md')
    expect(primera('golpes')).toContain('juegos/impacto-de-balas-y-golpes.md')
    expect(primera('manos')[0]).toBe('juegos/manos-y-armas.md')
    expect(primera('recargar')).toContain('juegos/manos-y-armas.md')
    expect(primera('apuntar')).toContain('juegos/manos-y-armas.md')
    expect(primera('ríos')[0]).toBe('juegos/generar-mundos.md')
    expect(primera('época')).toContain('juegos/generar-mundos.md')
    expect(primera('bosques')).toContain('juegos/generar-mundos.md')
    expect(primera('árboles')[0]).toBe('juegos/arte.md')
    expect(primera('guardar')).toContain('juegos/fluidez-y-guardado.md')
    expect(primera('pruebas')).toContain('juegos/pruebas-de-un-juego.md')
    expect(primera('rios')).toEqual(primera('ríos'))
    for (const e of entradas.filter((x) => x.ruta.startsWith('juegos/')))
      expect(valePara(e.para, 'app'), e.ruta).toBe(false)
  })

  describe('la búsqueda con casi todas las palabras (T-380)', () => {
    const reales: EntradaParaIa[] = enOrden(entradasReales).map((e) => {
      const { titulo, clase, para, seAplica, resumen } = leerEntrada(e.texto)
      return { ruta: e.ruta, titulo: titulo ?? '', clase, para, seAplica, resumen, texto: e.texto }
    })
    const inventada = (ruta: string, titulo: string, para = 'todos', cuerpo = ''): EntradaParaIa => ({
      ruta,
      titulo,
      clase: 'guía',
      para,
      seAplica: null,
      resumen: null,
      texto: `# ${titulo}\n\n${cuerpo}`,
    })
    const fichas = (t: string) => [...t.matchAll(/^- `(.*?)`/gm)].map((m) => m[1])
    /** Lo que contesta el conector, como lo ve una IA. */
    const buscar = async (es: EntradaParaIa[], q: string, tipo: string) => {
      const r = (await responderMensaje(
        {
          jsonrpc: '2.0',
          id: 1,
          method: 'tools/call',
          params: { name: 'biblioteca_buscar', arguments: { texto: q } },
        },
        { biblioteca: async () => es, tipo: async () => tipo } as unknown as ContextoMcp,
      )) as { result: { content: { text: string }[] } }
      return r.result.content[0]?.text ?? ''
    }
    const rutas = async (es: EntradaParaIa[], q: string, tipo: string) => fichas(await buscar(es, q, tipo))

    it('«paleta de colores» trae la guía de estilos, que no dice «paleta»', async () => {
      expect(await rutas(reales, 'paleta de colores', 'app')).toContain('diseno/estilos.md')
    })

    it('primero las que tienen todas las palabras; después, y dicho, las que tienen casi todas', async () => {
      const es = [
        inventada('desarrollo/a.md', 'El faro y el faro'),
        inventada('desarrollo/b.md', 'Otra cosa', 'todos', 'un faro rojo'),
        inventada('desarrollo/c.md', 'Nada que ver'),
      ]
      const t = await buscar(es, 'faro rojo', 'app')
      expect(fichas(t)).toEqual(['desarrollo/b.md', 'desarrollo/a.md'])
      const aviso = t.indexOf('Con casi todas las palabras')
      expect(aviso).toBeGreaterThan(t.indexOf('desarrollo/b.md'))
      expect(aviso).toBeLessThan(t.indexOf('desarrollo/a.md'))
      // Sin ninguna con todas, también se dice.
      expect(await buscar(es, 'faro azul', 'app')).toMatch(/^Ninguna tiene todas las palabras/)
      expect(buscarEntradas(es, 'rojo')).toHaveLength(1)
    })

    it('cuántas palabras pueden faltar: ninguna de una, una de hasta cinco, dos de seis', () => {
      expect([1, 2, 3, 5, 6, 9].map(puedenFaltar)).toEqual([0, 1, 1, 1, 2, 3])
    })

    it('en una app, las de juegos no les quitan lugar a las que valen y se nombran aparte', async () => {
      const es = [
        ...Array.from({ length: 12 }, (_, i) =>
          inventada(`juegos/j${i}.md`, 'El faro rojo', 'juego · escritorio'),
        ),
        inventada('desarrollo/a.md', 'Otra cosa', 'app, herramienta', 'un faro rojo'),
        inventada('desarrollo/b.md', 'Un faro', 'app, herramienta'),
      ]
      const t = await buscar(es, 'faro rojo', 'app')
      expect(fichas(t)).toEqual(['desarrollo/a.md', 'desarrollo/b.md'])
      const linea = t.split('\n').find((l) => l.startsWith('Solo para juegos, NO valen')) ?? ''
      expect(linea.match(/juegos\/j\d+/g)).toHaveLength(12)
      // En un juego siguen arriba, y las que no entran se nombran.
      const enJuego = await buscar(es, 'faro rojo', 'juego')
      expect(fichas(enJuego)).toEqual(Array.from({ length: 8 }, (_, i) => `juegos/j${i}.md`))
      expect(enJuego).not.toMatch(/Solo para juegos/)
      expect(enJuego).toMatch(/Quedan 5 más que coinciden: .*desarrollo\/a/)
      expect(enJuego).toMatch(/Queda 1 más con casi todas las palabras: desarrollo\/b\./)
      // Si solo hay de juegos, se muestran, con su marca.
      const solas = await buscar(es.slice(0, 3), 'faro', 'app')
      expect(fichas(solas)).toHaveLength(3)
      expect(solas).toMatch(/NO vale para este tipo/)
    })

    it('con la Biblioteca de verdad: «sonido» en una app no muestra juegos; en un juego, sí', async () => {
      const app = await rutas(reales, 'sonido', 'app')
      expect(app.length).toBeGreaterThan(0)
      expect(app.filter((r) => r?.startsWith('juegos/'))).toEqual([])
      expect((await rutas(reales, 'sonido', 'juego'))[0]).toBe('juegos/sonido.md')
    })

    it('sin texto sale el índice entero, y una palabra sola sigue exacta', async () => {
      for (const tipo of ['app', 'juego'])
        expect(await rutas(reales, '', tipo)).toEqual(reales.map((e) => e.ruta))
      for (const q of ['ueba', 'torio', 'zzzz'])
        expect(await buscar(reales, q, 'app'), q).toMatch(/^La biblioteca no tiene entradas sobre/)
    })
  })

  it('la guía de sonidos trae su medidor, que corre en la PC y se pide por su ruta (T-370)', () => {
    const medidor = 'juegos/sonidos-realistas/medir.py'
    expect(archivosReales).toContain(medidor)
    const guia = leer('juegos/sonidos-realistas.md')
    // Las órdenes que promete la guía son las que tiene el medidor.
    for (const orden of ['medir', 'pagina', 'mezcla']) {
      expect(guia).toMatch(new RegExp(`^\\| \`${orden} `, 'm'))
      expect(leer(medidor)).toContain(`"${orden}": orden_${orden}`)
    }
    // La página que arma no pide nada a internet.
    expect(leer(medidor)).not.toMatch(/https?:\/\//)
  })

  it('la guía del impacto trae su medidor de cuadros, con las órdenes que promete (T-371)', () => {
    const medidor = 'juegos/impacto-de-balas-y-golpes/cuadros.py'
    expect(archivosReales).toContain(medidor)
    const guia = leer('juegos/impacto-de-balas-y-golpes.md')
    for (const orden of ['tira', 'tiempos', 'destellos']) {
      expect(guia).toMatch(new RegExp(`^\\| \`${orden} VIDEO`, 'm'))
      expect(leer(medidor)).toContain(`"${orden}": orden_${orden}`)
    }
    // Lo que ya está en otra guía se cita, no se repite.
    expect(guia).toContain('juegos/sonidos-realistas.md')
    expect(guia).toContain('juegos/sonido-y-tension.md')
  })

  it('la guía de generar mundos trae su herramienta, con las órdenes que promete (T-361)', () => {
    const herramienta = 'juegos/generar-mundos/relieve.py'
    expect(archivosReales).toContain(herramienta)
    const guia = leer('juegos/generar-mundos.md')
    for (const orden of ['crear', 'medir', 'mirar', 'camino']) {
      expect(guia).toMatch(new RegExp(`^\\| \`${orden} `, 'm'))
      expect(leer(herramienta)).toContain(`"${orden}": orden_${orden}`)
    }
    // Lo que ya está en otra guía se cita, no se repite.
    expect(guia).toContain('juegos/mapas.md')
    expect(guia).toContain('juegos/mundo.md')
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
      'diseno/una.md **Clase:** es `tema`, `receta`, `guía`, `catálogo`, `fuentes`, no «truco»',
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
      'diseno/una.md **Fuente:** le falta la licencia de lo de afuera: `licencia MIT`, `CC BY 4.0`, `sin licencia`',
      'diseno/una.md una receta lleva `## Cómo se prueba`',
    ])
    expect(textos([{ ruta: 'diseno/una.md', texto: sinEnlaces }])).toEqual([
      'diseno/una.md termina con `## Dónde buscar más` y de uno a tres enlaces',
    ])
    const fuentes = buena('fuentes').replace(/## Dónde buscar más[\s\S]*$/, '')
    expect(textos([{ ruta: 'fuentes/una.md', texto: fuentes }])).toEqual([])
  })

  it('Para: todos o los tipos, y después cómo corre', () => {
    expect(problemaDePara('todos')).toBeNull()
    expect(problemaDePara('app, juego · consola, página (sin servidor)')).toBeNull()
    expect(problemaDePara('escritorio (Electron)')).toMatch(/empieza con `todos` o con los tipos/)
    expect(problemaDePara('app · móvil')).toMatch(/no «móvil»/)
  })

  it('una entrada sin su línea del índice, una fuera de un área y una que creció de más', () => {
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
    ])
    expect(textos([{ ruta: 'diseno/una.md', texto: buena().replace(/^\*\*Resumen:.*\n/m, '') }])).toEqual([
      'diseno/una.md faltan sus datos de arriba: **Resumen:**',
    ])
    expect(textos([{ ruta: 'diseno/una.md', texto: larga }])).toEqual([
      'diseno/una.md tiene 312 líneas; con más de 300, se parte en dos',
    ])
    expect(textos([])).toEqual([])
  })

  it('corre en el control, con la ruta del repo, solo donde está la biblioteca', () => {
    const base = { estados: [], trabajo: null, respuestas: new Map(), documentos: [], frentes: [] }
    expect(correrControl(base).filter((a) => a.regla === 'biblioteca')).toEqual([])
    const rota = { ruta: 'diseno/una.md', texto: buena().replace(/^# .*/, 'Sin título') }
    const avisos = correrControl({ ...base, biblioteca: { entradas: [rota] } }).filter(
      (a) => a.regla === 'biblioteca',
    )
    expect(avisos).toEqual([
      {
        regla: 'biblioteca',
        archivo: 'recursos/biblioteca/diseno/una.md',
        linea: 1,
        texto: 'la entrada empieza con su título: `# …`',
      },
    ])
  })
})

describe('el framework apunta a la biblioteca', () => {
  const esTema = (ruta: string) => leerEntrada(readFileSync(ruta, 'utf8')).clase === 'tema'
  const skill = readFileSync(join(MARCO, 'SKILL.md'), 'utf8')

  it('SKILL.md › La biblioteca dice cuándo mirarla y ya no lista las recetas', () => {
    expect(skill).toContain('## La biblioteca')
    expect(skill).not.toContain('## Las recetas')
    expect(existsSync(join(MARCO, 'recetas'))).toBe(false)
  })

  it('un juego va a la parte Juegos de la biblioteca desde su método, que nombra todas sus entradas (T-149, D-403)', () => {
    const seccion = readFileSync(join(MARCO, 'referencias', 'juego.md'), 'utf8')
    const entradas = mds(join(BIBLIOTECA, 'juegos'))
    expect(entradas.length).toBeGreaterThanOrEqual(15)
    // Las páginas generales no se nombran una por una: las trae la regla de la sección (T-377).
    expect(seccion).toContain('de clase `tema`')
    for (const e of entradas.filter((x) => !esTema(x))) expect(seccion).toContain(`juegos/${basename(e)}`)
    // Un juego no recorre hitos: sus referencias ya no le hablan.
    const deHitos = mds(join(MARCO, 'referencias')).filter((r) => /^[0-9]{2}-/.test(basename(r)))
    expect(deHitos.length).toBeGreaterThan(9)
    for (const r of deHitos) expect(readFileSync(r, 'utf8'), r).not.toContain('**En un juego**')
  })

  it('un juego sabe qué guía leer antes de cada frente, y la plantilla y el encargo lo mandan ahí (T-361)', () => {
    const titulo = 'Qué guía leer antes de cada frente'
    const juego = readFileSync(join(MARCO, 'referencias', 'juego.md'), 'utf8')
    const seccion = juego.split(`## ${titulo}`)[1] ?? ''
    const filas = seccion
      .split(/\r?\n/)
      .filter((l) => l.startsWith('| ') && !/\| Leé \||\| Antes de empezarlo \|/.test(l))
    expect(filas.length).toBeGreaterThan(12)
    // Una fila sin guía en su segunda columna no le dice nada a quien abre ese frente.
    for (const f of filas) expect(f.split('|')[2], f).toMatch(/`(?:juegos|diseno|formatos)\/[\w-]+\.md`/)
    // Cada guía de juegos es la primera de algo: ninguna queda solo como un «además».
    const primeras = filas.map((f) => f.split('|')[2]).join()
    for (const e of mds(join(BIBLIOTECA, 'juegos')).filter((x) => !esTema(x)))
      expect(primeras).toContain(`juegos/${basename(e)}`)
    // Lo que manda a leer le vale a un juego: el conector no lo esconde.
    for (const m of seccion.matchAll(/`((?:juegos|diseno|fuentes)\/[\w-]+\.md)`/g))
      expect(valePara(leerEntrada(leer(m[1] ?? '')).para, 'juego'), m[1]).toBe(true)
    for (const a of [
      'plantillas/juego/frente.md',
      'plantillas/juego/instrucciones-ia.md',
      'referencias/encargo.md',
    ])
      expect(readFileSync(join(MARCO, a), 'utf8'), a).toContain(`› ${titulo}`)
  })

  it('lo que el framework cita de la biblioteca existe', () => {
    const citas = mds(MARCO)
      .filter((a) => !a.endsWith('novedades.md')) // las novedades viejas son historia
      .flatMap((a) => [
        ...readFileSync(a, 'utf8').matchAll(/`((?:recetas|diseno|desarrollo|juegos|fuentes)\/[\w-]+\.md)`/g),
      ])
      .map((m) => m[1] ?? '')
    expect(citas.length).toBeGreaterThan(0)
    // Las entradas ya no están al lado del framework (D-429).
    for (const a of mds(MARCO).filter((x) => !x.endsWith('novedades.md')))
      expect(readFileSync(a, 'utf8'), a).not.toContain('../biblioteca/')
    for (const c of citas) expect(existsSync(join(BIBLIOTECA, c)), c).toBe(true)
  })

  it('los hitos 4 y 6 mandan a la guía de dirección, y el 6 trae el movimiento en el sistema', () => {
    const ux = readFileSync(join(MARCO, 'referencias', '04-ux.md'), 'utf8')
    const ui = readFileSync(join(MARCO, 'referencias', '06-ui.md'), 'utf8')
    expect(ux).toContain('`diseno/direccion.md`')
    expect(ux).toContain('`diseno/estilos.md`')
    expect(ui).toContain('`diseno/movimiento.md`')
    expect(ui).toContain('`diseno/direccion.md`')
    expect(ui).toContain('**Movimiento.**')
    expect(ui).toMatch(/`--dur-<uso>`/)
    expect(ui).toContain('prefers-reduced-motion: reduce')
    expect(ui).toContain('- [ ] Movimiento con sus tokens')
  })

  it('06-ui.md deja el repaso en la biblioteca y conserva la sección que citan los demás', () => {
    const ui = readFileSync(join(MARCO, 'referencias', '06-ui.md'), 'utf8')
    expect(ui).toContain('## Repaso antes de mostrar una maqueta')
    expect(ui).toContain('`diseno/repaso-de-maquetas.md`')
    expect(ui).not.toContain('- **Lo que sobra:**')
  })

  it('el armado lleva el complemento entero y, aparte, la biblioteca', () => {
    const armado = readFileSync(join('tools', 'armar-plugins.mjs'), 'utf8')
    expect(armado).toContain("join('recursos', 'plugins', 'iridium')")
    expect(armado).toContain("join('recursos', 'biblioteca')")
    const app = readFileSync('electron-builder.yml', 'utf8')
    expect(app).toMatch(/- from: out\/biblioteca\r?\n {4}to: biblioteca/)
    expect(app).toContain("'!out/biblioteca/**'")
  })
})
