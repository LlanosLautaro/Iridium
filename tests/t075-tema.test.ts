// T-75 (D-134, D-298): el tema propio. Solo tokens de `tokens.css`, en la carpeta Tema de Iridium; lo que no se lee
// se ve como en el negro; la guía para la IA se arma con los tokens de la versión instalada.
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { citaContraste, listaProblemas, resumenTema } from '../src/compartido/tema'
import { listarProyectos } from '../src/main/app/proyectos'
import { leerTokens } from '../src/main/core/diseno/tokens'
import { INSTRUCCION_TEMA } from '../src/main/core/sesiones'
import {
  colorDe,
  contraste,
  cssDelTema,
  estadoDelTema,
  guiaDelTema,
  leerTema,
  MINIMO_CONTRASTE,
  PARES,
  revisarContraste,
  TEMA_INICIAL,
  tokensDelTema,
} from '../src/main/core/tema'
import { prepararCarpetaIridium } from '../src/main/infra/carpeta-iridium'
import { ArchivoConfig, preferenciasDe } from '../src/main/infra/config'
import { leerEstadoTema, prepararTema } from '../src/main/infra/tema'

const TOKENS = await readFile(join(import.meta.dirname, '..', 'docs', 'diseno', 'tokens.css'), 'utf8')
const BASE = leerTokens(TOKENS).tokens

const raiz = (cuerpo: string) => `:root {\n${cuerpo}\n}\n`

describe('qué tokens puede pisar un tema', () => {
  it('colores, líneas, letras y sombras; no las medidas ni los espacios', () => {
    const nombres = new Set(tokensDelTema(BASE).map((t) => t.nombre))
    for (const n of [
      '--fondo',
      '--texto',
      '--borde',
      '--ui',
      '--tam-base',
      '--estilo-titulo',
      '--sombra-menu',
    ])
      expect(nombres).toContain(n)
    // El acento es un `var(--acento-cian)`: cuenta como color.
    expect(nombres).toContain('--acento')
    for (const n of ['--esp-3', '--alto-barra', '--radio-control', '--ancho-ventana', '--sale'])
      expect(nombres).not.toContain(n)
  })

  it('lee los que sirven y dice por qué deja los demás', () => {
    const t = leerTema(
      raiz(
        [
          '  --fondo: #101418;',
          '  --texto: #f0f0f0;',
          '  --esp-3: 40px;',
          '  --inventado: red;',
          '  --borde: url(http://x/y.png);',
          '  --hover: var(--elevado);',
          '  --fondo: #0b0e11;',
        ].join('\n'),
      ),
      BASE,
    )
    expect(t.tokens).toEqual([
      { nombre: '--texto', valor: '#f0f0f0' },
      { nombre: '--hover', valor: 'var(--elevado)' },
      { nombre: '--fondo', valor: '#0b0e11' },
    ])
    expect(t.ignorados.map((i) => i.nombre)).toEqual(['--esp-3', '--inventado', '--borde'])
    expect(t.ignorados[0]?.motivo).toMatch(/medidas/)
  })

  it('un valor que intenta salirse de su declaración no pasa', () => {
    const t = leerTema(':root { --texto: red } body { display: none; --fondo: #fff }', BASE)
    expect(t.tokens.map((x) => x.nombre)).toEqual(['--texto'])
    expect(cssDelTema(t.tokens, [])).toBe(':root {\n  --texto: red;\n}\n')
  })

  it('el tema recién hecho no cambia nada', () => {
    expect(leerTema(TEMA_INICIAL, BASE).tokens).toEqual([])
    expect(cssDelTema([], [])).toBe('')
  })
})

describe('el contraste', () => {
  it('entiende los colores escritos de las formas comunes', () => {
    expect(colorDe('#fff')).toEqual({ r: 255, g: 255, b: 255, a: 1 })
    expect(colorDe('#000000b3')?.a).toBeCloseTo(0.7, 2)
    expect(colorDe('rgb(10, 20, 30)')).toEqual({ r: 10, g: 20, b: 30, a: 1 })
    expect(colorDe('rgb(10 20 30 / 50%)')?.a).toBe(0.5)
    expect(colorDe('color-mix(in srgb, red 10%, blue)')).toBeNull()
    const negro = colorDe('#000') ?? { r: 0, g: 0, b: 0, a: 1 }
    const blanco = colorDe('#fff') ?? negro
    expect(contraste(negro, blanco)).toBeCloseTo(21, 0)
  })

  it('el negro de Iridium pasa en todos los pares que se controlan', () => {
    const todos = BASE.map((t) => ({ nombre: t.nombre, valor: t.valor }))
    const nombres = new Set(todos.map((t) => t.nombre))
    for (const p of PARES) {
      expect(nombres).toContain(p.texto)
      expect(nombres).toContain(p.fondo)
    }
    // Con todos «pisados» por su mismo valor, se miran todos los pares.
    expect(revisarContraste(todos, todos).problemas).toEqual([])
  })

  it('un texto que no se lee se deja de lado: se ve como en el negro', () => {
    const r = revisarContraste(BASE, [{ nombre: '--texto-3', valor: '#333333' }])
    expect(r.problemas.map((p) => p.texto)).toEqual(['--texto-3', '--texto-3'])
    expect(r.problemas[0]?.razon).toBeLessThan(MINIMO_CONTRASTE)
    expect(r.dejados).toEqual(['--texto-3'])
  })

  it('un fondo claro con el texto de siempre: se deja de lado el fondo', () => {
    const r = revisarContraste(BASE, [{ nombre: '--fondo', valor: '#f4f4f4' }])
    expect(r.problemas.length).toBeGreaterThan(0)
    expect(r.dejados).toEqual(['--fondo'])
  })

  it('un tema claro bien hecho pasa entero', () => {
    const claro = [
      ['--fondo', '#fbfbfa'],
      ['--elevado', '#ffffff'],
      ['--tarjeta', '#f3f3f2'],
      ['--sel-fondo', '#ececea'],
      ['--texto', '#1b1b1b'],
      ['--texto-2', '#4a4a4a'],
      ['--texto-3', '#5f5f5f'],
      ['--principal', '#1a7f4b'],
      ['--enlace', '#0b5cad'],
      ['--espera', '#8a4b00'],
      ['--espera-fondo', '#fff4e5'],
      ['--error', '#b3261e'],
      ['--error-fondo', '#fdecea'],
    ].map(([nombre = '', valor = '']) => ({ nombre, valor }))
    expect(revisarContraste(BASE, claro)).toEqual({ problemas: [], dejados: [] })
  })
})

describe('lo que ve Ajustes', () => {
  it('cuenta los colores y la letra, y deja afuera lo que no se lee', () => {
    const css = raiz(
      [
        '  --fondo: #0d1117;',
        '  --elevado: #161b22;',
        '  --texto-3: #2a2a2a;',
        '  --acento: #ff7ab6;',
        '  --ui: "Inter", system-ui, sans-serif;',
      ].join('\n'),
    )
    const t = estadoDelTema('C:/Tema', css, TOKENS)
    expect(t.tokens).toBe(5)
    expect(t.colores).toBe(4)
    expect(t.letra).toBe(true)
    expect(t.cambiaAcento).toBe(true)
    expect(t.problemas.length).toBeGreaterThan(0)
    expect(t.css).toContain('--fondo: #0d1117;')
    expect(t.css).not.toContain('--texto-3')
    expect(resumenTema(t)).toBe('cambia 4 colores y la letra')
    expect(listaProblemas(t)).toMatch(
      /^El texto de apoyo sobre el fondo \(\d,\d a 1\) y el texto de apoyo de los menús/,
    )
    const cita = citaContraste(t)
    expect(cita.texto).toContain('--texto-3 sobre --fondo')
    expect(cita.texto).toMatch(/4,5 a 1/)
  })

  it('sin carpeta o sin archivo, no hay tema', () => {
    expect(estadoDelTema(null, null, TOKENS)).toMatchObject({ carpeta: null, tokens: 0, css: '' })
    expect(estadoDelTema('C:/Tema', null, TOKENS)).toMatchObject({ carpeta: 'C:/Tema', tokens: 0 })
  })
})

describe('la guía para la IA', () => {
  it('sale de los tokens instalados, con su valor y su uso', () => {
    const guia = guiaDelTema(TOKENS, '9.9.9')
    expect(guia).toContain('Iridium 9.9.9')
    expect(guia).toMatch(/\| `--fondo` \| `#000000` \| el fondo de toda la app/)
    expect(guia).toContain('`--ui`')
    expect(guia).not.toContain('`--esp-3`')
    expect(guia).not.toContain('`--alto-barra`')
  })

  it('la instrucción de la conversación apunta a la guía y a tema.css', () => {
    expect(INSTRUCCION_TEMA).toContain('GUIA.md')
    expect(INSTRUCCION_TEMA).toContain('tema.css')
  })
})

describe('la carpeta Tema en el disco', () => {
  let base: string
  beforeEach(async () => {
    base = await mkdtemp(join(tmpdir(), 'iridium-t075-'))
  })
  afterEach(async () => {
    await rm(base, { recursive: true, force: true, maxRetries: 5 })
  })

  it('se crea con su tema vacío, la guía y las reglas; lo escrito no se pisa', async () => {
    const iridium = join(base, '.iridium')
    const carpeta = await prepararTema(iridium, TOKENS, '1.0.0')
    expect(carpeta).toBe(join(iridium, 'Tema'))
    expect(await readFile(join(carpeta, 'tema.css'), 'utf8')).toBe(TEMA_INICIAL)
    expect(await readFile(join(carpeta, 'AGENTS.md'), 'utf8')).toMatch(/Solo `tema.css`/)
    expect(await readFile(join(carpeta, 'GUIA.md'), 'utf8')).toContain('Iridium 1.0.0')

    await writeFile(join(carpeta, 'tema.css'), raiz('  --fondo: #0d1117;'))
    await prepararTema(iridium, TOKENS, '1.1.0')
    expect(await readFile(join(carpeta, 'tema.css'), 'utf8')).toContain('#0d1117')
    expect(await readFile(join(carpeta, 'GUIA.md'), 'utf8')).toContain('Iridium 1.1.0')
    expect(await leerEstadoTema(carpeta, TOKENS)).toMatchObject({ tokens: 1, colores: 1 })
  })

  it('el interruptor se guarda; apagado si falta o está roto', async () => {
    const archivo = join(base, 'config.json')
    expect(preferenciasDe(await new ArchivoConfig(archivo).leer()).temaPropio).toBe(false)
    await writeFile(archivo, JSON.stringify({ version: 1, temaPropio: 'sí' }))
    expect(preferenciasDe(await new ArchivoConfig(archivo).leer()).temaPropio).toBe(false)
    await new ArchivoConfig(archivo).guardar({ temaPropio: true })
    expect(preferenciasDe(await new ArchivoConfig(archivo).leer()).temaPropio).toBe(true)
  })

  it('una vez hecha, la lista la trae para abrir su conversación (no se crea sola)', async () => {
    const proyectos = join(base, 'Proyectos')
    const iridium = join(proyectos, '.iridium')
    await mkdir(join(proyectos, 'Alfa'), { recursive: true })
    const sin = await prepararCarpetaIridium(iridium)
    expect(sin.tema).toBeNull()
    await prepararTema(iridium, TOKENS, '1.0.0')
    const con = await prepararCarpetaIridium(iridium)
    expect(con.tema).toBe(join(iridium, 'Tema'))
    const lista = await listarProyectos(proyectos, iridium, con)
    expect(lista.iridium.tema?.ruta).toBe(join(iridium, 'Tema'))
    expect(lista.tipo === 'lista' && lista.proyectos.map((p) => p.nombre)).toEqual(['Alfa'])
  })
})
