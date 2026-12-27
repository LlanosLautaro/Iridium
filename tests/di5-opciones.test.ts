// DI-I5 (T-261, D-363): elegir entre tres opciones de una maqueta. La apuesta de cada opción (`<meta name="apuesta">`),
// las letras de una tanda, los cuatro pedidos a la IA (Tres opciones, Otras tres, Más como esta y Mezclar dos), lo que
// Iridium lee de cada opción, Quedarme con esta sin la apuesta, el control de una apuesta vacía y lo que dice el framework.
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { quedarmeConVersion, vistaDiseno } from '../src/main/app/diseno'
import { correrControl } from '../src/main/core/control'
import type { ArchivosDiseno } from '../src/main/core/control/tipos'
import { apuestaDe, apuestaVacia, descripcionDe } from '../src/main/core/diseno/maquetas'
import { pedidoMasComoEsta, pedidoMezclar, pedidoTresOpciones } from '../src/main/core/diseno/pedidos'
import { proximasLetras, sinDescripcion } from '../src/main/core/diseno/versiones'
import { leerArchivosDiseno } from '../src/main/infra/diseno/archivos'
import { ArchivoVistos } from '../src/main/infra/diseno/vistos'
import { tandas } from '../src/renderer/secciones/proyecto/diseno/tandas'

const MUESTRA = join(__dirname, 'muestras', 'diseno')

/** Una opción de `pantallas/lista.html`, como la escribiría la IA: su nombre y su apuesta. */
const opcion = (nombre: string, apuesta: string | null) => `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><title>Lista</title>
<meta name="descripcion" content="${nombre}">
${apuesta === null ? '' : `<meta name="apuesta" content="${apuesta}">\n`}<link rel="stylesheet" href="../../tokens.css"><link rel="stylesheet" href="../../piezas.css"></head>
<body><div class="tarjeta">Comprar pan</div></body></html>
`

describe('la apuesta de una opción', () => {
  it('se lee de su `<meta>`, en cualquier orden, y una versión de antes no la tiene', () => {
    expect(apuestaDe(opcion('Una fila', 'Apuesta por la densidad: todo entra'))).toBe(
      'Apuesta por la densidad: todo entra',
    )
    expect(apuestaDe('<meta content=" Apuesta por el color " name="apuesta">')).toBe('Apuesta por el color')
    expect(apuestaDe(opcion('Una fila', null))).toBeNull()
    expect(descripcionDe(opcion('Una fila', 'x'))).toBe('Una fila')
  })
  it('vacía no dice nada: el control la marca', () => {
    expect(apuestaVacia(opcion('Una fila', ''))).toBe(true)
    expect(apuestaVacia(opcion('Una fila', '  '))).toBe(true)
    expect(apuestaVacia(opcion('Una fila', 'algo'))).toBe(false)
    expect(apuestaVacia(opcion('Una fila', null))).toBe(false)
  })
  it('al quedarse con una, se van la frase y la apuesta', () => {
    const limpia = sinDescripcion(opcion('Una fila', 'Apuesta por la densidad'))
    expect(limpia).not.toContain('descripcion')
    expect(limpia).not.toContain('apuesta')
    expect(limpia).toContain('../../tokens.css')
  })
})

describe('las letras y las tandas', () => {
  it('una tanda lleva las primeras letras libres', () => {
    expect(proximasLetras([], 3)).toEqual(['a', 'b', 'c'])
    expect(proximasLetras(['versiones/x/a.html', 'versiones/x/c.html'], 3)).toEqual(['b', 'd', 'e'])
    const casi = Array.from({ length: 25 }, (_, i) => `versiones/x/${String.fromCharCode(97 + i)}.html`)
    expect(proximasLetras(casi, 3)).toEqual(['z'])
  })
  it('se ven de a tres, las más nuevas primero', () => {
    expect(tandas(['a', 'b', 'c', 'd', 'e', 'f', 'g'])).toEqual([['e', 'f', 'g'], ['b', 'c', 'd'], ['a']])
    expect(tandas(['a'])).toEqual([['a']])
    expect(tandas([])).toEqual([])
  })
})

describe('los pedidos de opciones', () => {
  const archivos = ['versiones/lista/a.html', 'versiones/lista/b.html', 'versiones/lista/c.html']
  it('Tres opciones: dónde escribirlas, que apuesten por algo distinto, su nombre y su apuesta, sin tocar la de hoy', () => {
    const p = pedidoTresOpciones('pantallas/lista.html', archivos, [])
    expect(p).toContain('Trae tres opciones de la maqueta `docs/diseno/pantallas/lista.html`')
    for (const a of archivos) expect(p).toContain(`\`docs/diseno/${a}\``)
    expect(p).toContain('Piensa antes cinco a siete')
    expect(p).toContain('cada una apuesta por algo distinto')
    expect(p).toContain('<meta name="descripcion"')
    expect(p).toContain('<meta name="apuesta"')
    expect(p).toContain('`../../tokens.css`')
    expect(p).toContain('No cambies `docs/diseno/pantallas/lista.html`, el índice ni `tokens.css`')
    expect(p).toContain('`referencias/06-ui.md` › Maquetas › Tres opciones')
    expect(p).toContain('lo que te pido después de esta cita')
    expect(p).not.toContain('Ya se vieron')
  })
  it('Otras tres: nombra las que ya se vieron para no repetirlas', () => {
    const p = pedidoTresOpciones(
      'pantallas/lista.html',
      ['versiones/lista/d.html', 'versiones/lista/e.html', 'versiones/lista/f.html'],
      [
        { letra: 'A', frase: 'Una fila', apuesta: 'Apuesta por la densidad' },
        { letra: 'B', frase: null, apuesta: null },
      ],
    )
    expect(p).toContain('Ya se vieron estas; no repitas sus apuestas:')
    expect(p).toContain('- A: Una fila (Apuesta por la densidad)')
    expect(p).toContain('- B: sin nombre')
  })
  it('Más como esta: a partir de una, y lo que gustó lo escribe el usuario', () => {
    const p = pedidoMasComoEsta(
      'pantallas/lista.html',
      { archivo: 'versiones/lista/b.html', letra: 'B' },
      ['versiones/lista/d.html', 'versiones/lista/e.html', 'versiones/lista/f.html'],
      [],
    )
    expect(p).toContain('a partir de la B (`docs/diseno/versiones/lista/b.html`)')
    expect(p).toContain('Lo que me gustó de ella te lo digo después de esta cita')
    expect(p).toContain('`docs/diseno/versiones/lista/f.html`')
  })
  it('Mezclar dos: una sola opción nueva, también con la de hoy', () => {
    const p = pedidoMezclar(
      'pantallas/lista.html',
      [
        { archivo: 'pantallas/lista.html', nombre: 'de hoy' },
        { archivo: 'versiones/lista/c.html', nombre: 'C' },
      ],
      'versiones/lista/d.html',
    )
    expect(p).toContain('la de hoy (`docs/diseno/pantallas/lista.html`) y la C')
    expect(p).toContain('Escríbela en `docs/diseno/versiones/lista/d.html`')
    expect(p).toContain('Es una maqueta más')
  })
})

describe('las opciones en la sección', () => {
  let base: string
  let proyecto: string
  const diseno = (...p: string[]) => join(proyecto, 'docs', 'diseno', ...p)
  beforeEach(async () => {
    base = await mkdtemp(join(tmpdir(), 'iridium-di5-'))
    proyecto = join(base, 'Alfa')
    await cp(MUESTRA, proyecto, { recursive: true })
    await mkdir(diseno('versiones', 'lista'), { recursive: true })
    await writeFile(diseno('versiones', 'lista', 'a.html'), opcion('Una fila', 'Apuesta por la densidad'))
    await writeFile(diseno('versiones', 'lista', 'b.html'), opcion('Tarjetas grandes', null))
  })
  afterEach(() => rm(base, { recursive: true, force: true }))

  it('cada opción trae su apuesta; una de antes, null', async () => {
    const v = await vistaDiseno(proyecto, 'maqueta://x/', new ArchivoVistos(join(base, 'diseno.json')))
    if (v.tipo !== 'diseno') throw new Error('sin diseño')
    const lista = v.grupos.flatMap((g) => g.maquetas).find((m) => m.archivo === 'pantallas/lista.html')
    expect(lista?.versiones.map((x) => [x.letra, x.descripcion, x.apuesta])).toEqual([
      ['A', 'Una fila', 'Apuesta por la densidad'],
      ['B', 'Tarjetas grandes', null],
    ])
  })
  it('Quedarme con esta deja la maqueta sin la apuesta', async () => {
    await quedarmeConVersion(proyecto, 'pantallas/lista.html', 'versiones/lista/a.html', async (p) => {
      await rm(p, { recursive: true, force: true })
    })
    const ahora = await readFile(diseno('pantallas', 'lista.html'), 'utf8')
    expect(ahora).not.toContain('apuesta')
    expect(ahora).toContain('href="../tokens.css"')
  })
  it('el control: la apuesta vacía se marca; sin apuesta, nada', async () => {
    expect(control(await leerArchivosDiseno(proyecto))).toEqual([])
    await writeFile(diseno('versiones', 'lista', 'c.html'), opcion('Grilla', ''))
    expect(control(await leerArchivosDiseno(proyecto))).toEqual([
      'docs/diseno/versiones/lista/c.html la apuesta de la opción está vacía: escribe en `<meta name="apuesta" content="…">` por qué apuesta, en una línea, o sácala',
    ])
  })
})

const control = (d: ArchivosDiseno | null): string[] =>
  correrControl({ estados: [], trabajo: null, respuestas: new Map(), documentos: [], frentes: [], diseno: d })
    .filter((x) => x.regla === 'diseno' && x.archivo.includes('versiones/'))
    .map((x) => `${x.archivo}${x.linea ? `:${x.linea}` : ''} ${x.texto}`)

describe('el framework', () => {
  it('le dice a la IA cómo escribir tres opciones: su nombre, su apuesta y que sean distintas', async () => {
    const base = join(__dirname, '..', 'recursos/plugins/iridium/skills/iridium')
    const ui = await readFile(join(base, 'referencias/06-ui.md'), 'utf8')
    expect(ui).toContain('**Tres opciones**')
    expect(ui).toContain('<meta name="apuesta"')
    expect(await readFile(join(base, 'formatos/maquetas.md'), 'utf8')).toContain('<meta name="apuesta"')
  })
})
