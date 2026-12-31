// Frente Biblioteca (D-216, D-228, D-429, PL-I3, PL-I23): cómo es una entrada, qué se marca, el índice, la búsqueda y la
// skill `biblioteca`, que es la puerta. Las entradas de verdad no están en el repositorio (T-372): acá se usa una biblioteca
// de muestra, y lo que se le pide a su contenido se mira al guardar y al publicar.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { basename, join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  enOrden,
  leerEntrada,
  ORDEN_DE_ENTRADAS,
  problemaDePara,
  RUTA_DE_ENTRADA,
  revisarBiblioteca,
} from '../src/main/core/biblioteca'
import { problemasDeCatalogo, TOKENS_DE_ESTILO } from '../src/main/core/biblioteca-catalogo'
import {
  buscarEntradas,
  type ContextoMcp,
  type EntradaParaIa,
  puedenFaltar,
  responderMensaje,
} from '../src/main/core/mcp-iridium'
import { CSS_ESCENA, CSS_PANTALLA, CSS_TARJETA } from '../src/renderer/secciones/biblioteca/escenas'

const SKILLS = join('recursos', 'plugins', 'iridium', 'skills')
const MARCO = join(SKILLS, 'iridium')
const BIBLIOTECA = join('tests', 'muestras', 'biblioteca')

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

  it('el índice se arma con el Resumen de cada una, en un orden sin repetidas', () => {
    for (const e of entradasReales) expect(leerEntrada(e.texto).resumen, e.ruta).toMatch(/\S{3}/)
    for (const r of ORDEN_DE_ENTRADAS) expect(r).toMatch(RUTA_DE_ENTRADA)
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

  it('una biblioteca bien escrita, con sus catálogos y su programa, no tiene avisos', () => {
    const conTexto = archivosReales.map((ruta) => ({ ruta, texto: leer(ruta) }))
    expect(conTexto.length).toBeGreaterThan(10)
    expect(revisarBiblioteca(entradasReales, conTexto)).toEqual([])
  })

  it('las entradas no están en el repositorio: el original es la carpeta Biblioteca (T-372)', () => {
    expect(existsSync(join('recursos', 'biblioteca'))).toBe(false)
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

  it('a un estilo se le piden sus tokens con su uso y que se lea (D-369)', () => {
    const estilos = archivosReales.filter((a) => a.startsWith('diseno/estilos/'))
    expect(estilos).toHaveLength(4)
    for (const a of estilos) expect(problemasDeCatalogo(a, leer(a)), a).toEqual([])
    const ruta = 'diseno/estilos/papel-y-tinta.css'
    const con = (antes: string | RegExp, despues: string) => {
      const t = leer(ruta).replace(antes, despues)
      expect(t).not.toBe(leer(ruta))
      return problemasDeCatalogo(ruta, t).join(' · ')
    }
    // Los mismos finales de línea que deja el Bloc de notas no cuentan.
    expect(problemasDeCatalogo(ruta, `\uFEFF${leer(ruta).replaceAll('\n', '\r\n')}`)).toEqual([])
    expect(con(/^\/\*.*\n/, '')).toContain('empieza con su nombre y su frase')
    expect(con(/^ *--dur-pulso:.*\n/m, '')).toBe('le faltan tokens que usa su muestra: --dur-pulso')
    expect(con(/(--hover: #ebe4d6;).*/, '$1')).toContain(
      'su uso en un comentario al final de su renglón: falta en --hover',
    )
    expect(con('--texto-3: #6b6457', '--texto-3: #a59d8f')).toBe(
      'no se lee bien (el contraste tiene que dar 4.5 o más): `--texto-3` sobre `--fondo`, `--texto-3` sobre `--superficie`',
    )
    expect(con('--sobre-principal: #fbf8f1', '--sobre-principal: #9c5b42')).toContain(
      '`--sobre-principal` sobre `--principal`',
    )
    // Un color que no se sabe calcular no entra callado: se pide de otra forma (E-184).
    for (const c of ['hsl(40, 8%, 80%)', 'lightgray', 'oklch(0.8 0.02 80)', 'var(--borde)'])
      expect(con('--texto-3: #6b6457', `--texto-3: ${c}`), c).toBe(
        'el contraste no se puede calcular: escribe el color como `#rrggbb` o `rgba(…)` en --texto-3',
      )
    for (const c of ['#6b645740', '#6b64', 'rgba(107, 100, 87, 0.25)'])
      expect(con('--texto-3: #6b6457', `--texto-3: ${c}`), c).toContain('no se lee bien')
    for (const c of ['white', 'hsl(0, 0%, 91%)', 'color-mix(in srgb, #ffffff 90%, #000000)'])
      expect(
        con(/--fondo-imagen: [^;]*;/, `--fondo-imagen: linear-gradient(${c}, transparent);`),
        c,
      ).toContain('en --fondo-imagen')
    // El vidrio se mira también sobre la mancha más clara de su fondo.
    const vidrio = 'diseno/estilos/vidrio-esmerilado.css'
    const claro = leer(vidrio).replace(/(--fondo-imagen:[^;]*?)#[\da-f]{6}/i, '$1#e8e8e8')
    expect(claro).not.toBe(leer(vidrio))
    expect(problemasDeCatalogo(vidrio, claro).join()).toContain('no se lee bien')
  })

  it('a un movimiento, su ficha, su versión quieta y nada escrito fuera de los tokens (D-369)', () => {
    const todos = archivosReales.filter((a) => a.startsWith('diseno/movimiento/'))
    expect(todos).toHaveLength(6)
    for (const a of todos) expect(problemasDeCatalogo(a, leer(a)), a).toEqual([])
    const ruta = 'diseno/movimiento/pulso.css'
    const con = (antes: string | RegExp, despues: string) =>
      problemasDeCatalogo(ruta, leer(ruta).replace(antes, despues)).join(' · ')
    expect(con('MV-1 · ', '')).toContain('empieza con su ficha')
    expect(con('Para qué:', 'Sirve:')).toBe('a su ficha le falta `Para qué:`')
    expect(con('latiendo, quieta', 'latiendo')).toContain('va también `quieta`')
    expect(con('(prefers-reduced-motion: reduce)', '(min-width: 1px)')).toContain(
      'le falta su versión quieta',
    )
    expect(con('var(--acento);', '#ff0000;')).toContain('un color escrito')
    expect(con('var(--acento);', 'hsl(0, 100%, 50%);')).toContain('un color escrito')
    expect(con('var(--dur-pulso)', '2s')).toContain('una duración escrita')
    // Los archivos de otras entradas no son de estos catálogos.
    expect(problemasDeCatalogo('juegos/interfaz/menu.css', ':root { --a: 1 }')).toEqual([])
  })

  it('los tokens que se piden son los que traen todos los estilos, y alcanzan para lo que los muestra', () => {
    const muestras = CSS_TARJETA + CSS_PANTALLA + CSS_ESCENA
    const movimientos = archivosReales
      .filter((a) => a.startsWith('diseno/movimiento/'))
      .map(leer)
      .join('\n')
    const usados = [...(muestras + movimientos).matchAll(/var\((--[\w-]+)\)/g)].map((m) => m[1] ?? '')
    expect([...new Set(usados)].filter((t) => !TOKENS_DE_ESTILO.includes(t))).toEqual([])
    // Los mismos en cada estilo: sin las letras, la muestra pierde las suyas sin aviso (E-184).
    for (const a of archivosReales.filter((x) => x.startsWith('diseno/estilos/'))) {
      const suyos = [...leer(a).matchAll(/^\s*(--[\w-]+):/gm)].map((m) => m[1])
      expect(suyos.sort(), a).toEqual([...TOKENS_DE_ESTILO].sort())
      for (const t of ['--ui', '--titulos', '--mono', '--hover'])
        expect(
          problemasDeCatalogo(a, leer(a).replace(new RegExp(`^\\s*${t}:.*\n`, 'm'), '')).join(),
          t,
        ).toContain(`le faltan tokens que usa su muestra: ${t}`)
    }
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

    it('«sonido» en una app no muestra juegos; en un juego, sí', async () => {
      const app = await rutas(reales, 'sonido', 'app')
      expect(app.length).toBeGreaterThan(0)
      expect(app.filter((r) => r?.startsWith('juegos/'))).toEqual([])
      expect(await rutas(reales, 'sonido', 'juego')).toContain('juegos/sonido.md')
    })

    it('sin texto sale el índice entero, y una palabra sola sigue exacta', async () => {
      for (const tipo of ['app', 'juego'])
        expect(await rutas(reales, '', tipo)).toEqual(reales.map((e) => e.ruta))
      for (const q of ['ueba', 'torio', 'zzzz'])
        expect(await buscar(reales, q, 'app'), q).toMatch(/^La biblioteca no tiene entradas sobre/)
    })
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
})

describe('el framework apunta a la biblioteca', () => {
  const skill = readFileSync(join(MARCO, 'SKILL.md'), 'utf8')

  it('SKILL.md › La biblioteca dice cuándo mirarla y ya no lista las recetas', () => {
    expect(skill).toContain('## La biblioteca')
    expect(skill).not.toContain('## Las recetas')
    expect(existsSync(join(MARCO, 'recetas'))).toBe(false)
  })

  it('un juego va a la parte Juegos de la biblioteca desde su método (T-149, D-403)', () => {
    const seccion = readFileSync(join(MARCO, 'referencias', 'juego.md'), 'utf8')
    // Las páginas generales no se nombran una por una: las trae la regla de la sección (T-377).
    expect(seccion).toContain('de clase `tema`')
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
    for (const a of [
      'plantillas/juego/frente.md',
      'plantillas/juego/instrucciones-ia.md',
      'referencias/encargo.md',
    ])
      expect(readFileSync(join(MARCO, a), 'utf8'), a).toContain(`› ${titulo}`)
  })

  // Que cada una exista se mira al publicar y al armar (`entradasDelFramework`): si falta, Publicar frena.
  it('el framework cita las entradas por su ruta en la biblioteca, no como archivos suyos', () => {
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
    expect(armado).toContain("ponerEnLaApp(join('out', 'biblioteca'), publicada)")
    const app = readFileSync('electron-builder.yml', 'utf8')
    expect(app).toMatch(/- from: out\/biblioteca\r?\n {4}to: biblioteca/)
    expect(app).toContain("'!out/biblioteca/**'")
  })
})
