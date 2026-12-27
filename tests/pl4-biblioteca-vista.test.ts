// Frente Biblioteca, PL-I4 (D-236; ux-biblioteca.md › BI-1 y BI-2): la biblioteca vista desde Iridium. Lo que dice
// cada fila, los filtros por área (un área vacía no aparece), el buscador, «para revisar» en una de afuera de más de
// un año, la entrada abierta sin sus datos de arriba y con los enlaces al navegador, y lo que falla.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import {
  areasConEntradas,
  detalleDeEntrada,
  type EntradaVista,
  filtrarEntradas,
  muestraDeArchivo,
  paraRevisar,
  revisadaEnPalabras,
  separarQuieto,
  soloAPedido,
} from '../src/compartido/biblioteca'
import { abrirEntradaBiblioteca, cuerpoDeEntrada, leerBibliotecaVista } from '../src/main/app/biblioteca'
import { CSS_ESCENA, CSS_TARJETA, ESCENAS } from '../src/renderer/secciones/biblioteca/escenas'

const REAL = join('recursos', 'plugins', 'iridium', 'skills', 'biblioteca')
const HOY = new Date(2026, 11, 2)

const entrada = (cambio: Partial<EntradaVista>): EntradaVista => ({
  ruta: 'recetas/alfa.md',
  area: 'recetas',
  titulo: 'Alfa',
  clase: 'receta',
  para: 'todos · escritorio (Electron), página',
  seAplica: 'al armar las pruebas.',
  fuente: 'propia (D-1)',
  revisada: '2026-11-27',
  problemas: [],
  ...cambio,
})

describe('lo que dice cada fila (BI-1)', () => {
  it('la clase, para qué sin aclaraciones, solo a pedido y la fecha', () => {
    expect(detalleDeEntrada(entrada({}), HOY)).toBe(
      'receta · todos · escritorio, página · revisada el 27 nov',
    )
    const aPedido = entrada({ seAplica: 'solo cuando el usuario la pide (no llega como novedad).' })
    expect(soloAPedido(aPedido)).toBe(true)
    expect(detalleDeEntrada(aPedido, HOY)).toContain('solo a pedido')
    expect(soloAPedido(entrada({ seAplica: 'al retomar un proyecto.' }))).toBe(false)
  })
  it('de otro año, la fecha lleva el año', () => {
    expect(revisadaEnPalabras('2025-10-14', HOY)).toBe('revisada el 14 oct 2025')
    expect(revisadaEnPalabras(null, HOY)).toBeNull()
  })
  it('para revisar: solo la de afuera revisada hace más de un año', () => {
    const afuera = { fuente: 'las guías de https://ejemplo.com, licencia MIT' }
    expect(paraRevisar({ ...afuera, revisada: '2025-12-01' }, HOY)).toBe(true)
    expect(paraRevisar({ ...afuera, revisada: '2025-12-02' }, HOY)).toBe(false)
    expect(paraRevisar({ fuente: 'propia (D-1)', revisada: '2020-01-01' }, HOY)).toBe(false)
  })
})

describe('las áreas y el buscador (BI-1)', () => {
  const todas = [
    entrada({}),
    entrada({ ruta: 'recetas/beta.md', titulo: 'Beta sola', seAplica: 'solo a pedido.' }),
    entrada({ ruta: 'diseno/gamma.md', area: 'diseno', titulo: 'Repaso de pantallas', clase: 'guía' }),
  ]
  it('Todas y las áreas con entradas, con su número; un área vacía no aparece', () => {
    expect(areasConEntradas(todas)).toEqual([
      { clave: '', nombre: 'Todas', n: 3 },
      { clave: 'recetas', nombre: 'Recetas', n: 2 },
      { clave: 'diseno', nombre: 'Diseño', n: 1 },
    ])
  })
  it('filtra por el título y la línea de abajo, en el área elegida, sin importar tildes', () => {
    expect(filtrarEntradas(todas, 'recetas', '', HOY).map((e) => e.titulo)).toEqual(['Alfa', 'Beta sola'])
    expect(filtrarEntradas(todas, '', 'GUIA', HOY).map((e) => e.titulo)).toEqual(['Repaso de pantallas'])
    expect(filtrarEntradas(todas, '', 'a pedido', HOY).map((e) => e.titulo)).toEqual(['Beta sola'])
    expect(filtrarEntradas(todas, 'diseno', 'alfa', HOY)).toEqual([])
  })
  it('busca por cómo empieza cada palabra, también a medio escribir, y no en el medio (T-379)', () => {
    const titulos = (q: string) => filtrarEntradas(todas, '', q, HOY).map((e) => e.titulo)
    expect(titulos('pant')).toEqual(['Repaso de pantallas'])
    expect(titulos('p')).toHaveLength(3)
    expect(titulos('pantallas repaso')).toEqual(['Repaso de pantallas'])
    expect(titulos('tallas')).toEqual([])
    expect(titulos('eta')).toEqual([])
  })
})

describe('la biblioteca que trae Iridium', () => {
  it('se lee entera, sin nada mal escrito', async () => {
    const r = await leerBibliotecaVista(REAL)
    if (r.tipo !== 'ok') throw new Error('no se leyó')
    expect(r.entradas.length).toBeGreaterThanOrEqual(4)
    expect(r.entradas.every((e) => e.problemas.length === 0 && e.revisada && e.clase)).toBe(true)
    expect(r.entradas.map((e) => e.ruta)).toContain('recetas/pruebas-sin-ventanas.md')
  })
  it('una entrada abierta: sin el título ni los datos de arriba, los enlaces al navegador', async () => {
    const r = await abrirEntradaBiblioteca(REAL, 'fuentes/donde-buscar.md')
    if (r.tipo !== 'ok') throw new Error(r.texto)
    expect(r.entrada.titulo).toBe('Dónde buscar cuando falta algo o hay un error')
    expect(r.html).not.toContain('**Clase:**')
    expect(r.html).not.toContain('<h1')
    expect(r.html).toMatch(/<a href="#" data-externo="https:\/\/www\.electronjs\.org\/docs\/latest"/)
  })
})

describe('un catálogo vivo (T-289, BI-3)', () => {
  const abrir = async (ruta: string) => {
    const r = await abrirEntradaBiblioteca(REAL, ruta)
    if (r.tipo !== 'ok') throw new Error(r.texto)
    return r.muestras
  }
  it('los estilos, en el orden del texto, con su nombre y su frase, y con sus tokens', async () => {
    const m = await abrir('diseno/estilos.md')
    expect(m.map((x) => x.nombre)).toEqual([
      'Negro de instrumento',
      'Vidrio esmerilado',
      'Papel y tinta',
      'Consola de película',
    ])
    expect(m.every((x) => x.que === 'estilo' && x.css.includes(':root') && x.detalle.length > 20)).toBe(true)
  })
  it('todo lo que usan la tarjeta y las escenas lo define cada estilo', async () => {
    const usadas = [...(CSS_TARJETA + CSS_ESCENA).matchAll(/var\((--[\w-]+)\)/g)].map((x) => x[1])
    expect(usadas.length).toBeGreaterThan(10)
    for (const x of await abrir('diseno/estilos.md'))
      expect(
        usadas.filter((v) => !x.css.includes(`${v}:`)),
        x.nombre,
      ).toEqual([])
  })
  it('los movimientos, con su versión quieta aparte, los tokens del primer estilo y una escena cada uno', async () => {
    const m = await abrir('diseno/movimiento.md')
    expect(m.map((x) => x.nombre)).toEqual([
      'Pulso',
      'Brillo',
      'Luz que cruza',
      'Entrada escalonada',
      'Barrido de radar',
      'Datos que corren',
    ])
    for (const x of m) {
      expect(x.css).toContain('--fondo: #000000')
      expect(x.css).toContain(`.${x.clave}`)
      expect(x.css).not.toContain('prefers-reduced-motion')
      expect(x.quieto).toContain('animation')
      expect(ESCENAS[x.clave], `falta la escena de ${x.clave} en escenas.ts`).toContain(`class="${x.clave}"`)
    }
    expect(m.filter((x) => x.unaVez).map((x) => x.clave)).toEqual(['brillo', 'entrada-escalonada'])
    expect(m[0]?.detalle).toBe('Algo vivo que espera: una tarea corriendo, el paso en el que estás')
  })
  it('una entrada que no es un catálogo de diseño no trae muestras', async () => {
    expect(await abrir('recetas/pruebas-sin-ventanas.md')).toEqual([])
    expect(muestraDeArchivo('diseno/x/a.css', '.a { color: red }')).toBeNull()
    expect(muestraDeArchivo('diseno/x/a.json', ':root {')).toBeNull()
  })
  it('separa el bloque de menos movimiento aunque tenga keyframes adentro', () => {
    const r = separarQuieto(
      '.a{b:c}\n@media (prefers-reduced-motion: reduce) { .a{x:y} @keyframes k { from { o:0 } } }\n.z{q:w}',
    )
    expect(r.css.replace(/\s+/g, '')).toBe('.a{b:c}.z{q:w}')
    expect(r.quieto).toBe('.a{x:y} @keyframes k { from { o:0 } }')
  })
})

describe('lo que falla', () => {
  let dir = ''
  afterEach(() => rmSync(dir, { recursive: true, force: true }))
  const armar = (archivos: Record<string, string>) => {
    dir = mkdtempSync(join(tmpdir(), 'iridium-biblioteca-'))
    for (const [ruta, texto] of Object.entries(archivos)) {
      mkdirSync(join(dir, ruta, '..'), { recursive: true })
      writeFileSync(join(dir, ruta), texto)
    }
    return dir
  }
  it('sin la carpeta o sin el índice: no se encontró', async () => {
    expect(await leerBibliotecaVista(join(tmpdir(), 'no-existe-la-biblioteca'))).toEqual({ tipo: 'falta' })
    expect(await leerBibliotecaVista(armar({ 'recetas/a.md': '# A\n' }))).toEqual({ tipo: 'falta' })
  })
  it('una entrada mal escrita sale con lo que marca el control y se puede abrir', async () => {
    const c = armar({
      'SKILL.md': '# Índice\n- `recetas/a.md`: algo.\n',
      'recetas/a.md': 'sin título\n\nTexto.\n',
    })
    const r = await leerBibliotecaVista(c)
    if (r.tipo !== 'ok') throw new Error('no se leyó')
    expect(r.entradas[0]?.titulo).toBe('a')
    expect(r.entradas[0]?.problemas.join(' ')).toContain('empieza con su título')
    const abierta = await abrirEntradaBiblioteca(c, 'recetas/a.md')
    expect(abierta.tipo).toBe('ok')
  })
  it('una entrada que ya no está dice cuál', async () => {
    const c = armar({ 'SKILL.md': '# Índice\n' })
    expect(await abrirEntradaBiblioteca(c, 'recetas/otra.md')).toEqual({
      tipo: 'error',
      texto: 'La entrada recetas/otra.md ya no está en la biblioteca.',
    })
  })
  // Paso 8 (calidad): los casos raros.
  it('una biblioteca con su índice y sin entradas se lee vacía (la vista lo dice, no es «no se encontró»)', async () => {
    expect(await leerBibliotecaVista(armar({ 'SKILL.md': '# Índice\n' }))).toEqual({
      tipo: 'ok',
      entradas: [],
    })
  })
  it('una entrada guardada con BOM (el Bloc de notas) tiene su título y su cuerpo empieza después de los datos', async () => {
    const bom = String.fromCharCode(0xfeff)
    const c = armar({
      'SKILL.md': '# Índice\n- `recetas/a.md`: algo.\n',
      'recetas/a.md': `${bom}# La receta A\r\n\r\n**Clase:** receta\r\n\r\nPrimer párrafo.\r\n`,
    })
    const r = await leerBibliotecaVista(c)
    if (r.tipo !== 'ok') throw new Error('no se leyó')
    expect(r.entradas[0]?.titulo).toBe('La receta A')
    const abierta = await abrirEntradaBiblioteca(c, 'recetas/a.md')
    if (abierta.tipo !== 'ok') throw new Error('no se abrió')
    expect(abierta.html).not.toContain('La receta A')
    expect(abierta.html).toContain('Primer párrafo.')
  })
  it('una fecha que no existe no se muestra y el control la marca', async () => {
    const c = armar({
      'SKILL.md': '# Índice\n- `recetas/a.md`: algo.\n',
      'recetas/a.md': '# A\n\n**Clase:** receta\n**Revisada:** 2026-13-45\n\nTexto.\n',
    })
    const r = await leerBibliotecaVista(c)
    if (r.tipo !== 'ok') throw new Error('no se leyó')
    expect(r.entradas[0]?.revisada).toBeNull()
    expect(detalleDeEntrada(r.entradas[0] as EntradaVista, HOY)).toBe('receta')
    expect(r.entradas[0]?.problemas.join(' ')).toContain('que existe, no «2026-13-45»')
  })
  it('un enlace que no es de la web no es enlace y el HTML crudo queda como texto', async () => {
    const c = armar({
      'SKILL.md': '# Índice\n- `recetas/a.md`: algo.\n',
      'recetas/a.md': '# A\n\n[mal](javascript:alert(1)) y [archivo](file:///C:/x) y <b>crudo</b>\n',
    })
    const abierta = await abrirEntradaBiblioteca(c, 'recetas/a.md')
    if (abierta.tipo !== 'ok') throw new Error('no se abrió')
    expect(abierta.html).not.toContain('<a')
    expect(abierta.html).not.toContain('<b>')
  })
  it('el cuerpo deja afuera solo el título y los datos', () => {
    const t =
      '# T\n\n**Clase:** guía\n**Para:** todos\n**Revisada:** 2026-01-01\n\nPrimer párrafo.\n\n## Más\n'
    expect(cuerpoDeEntrada(t)).toBe('Primer párrafo.\n\n## Más')
  })
})
