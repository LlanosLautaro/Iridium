// `biblioteca_guardar` (frente Biblioteca, PL-I25, E-83, T-372, T-362, D-435): una IA suma o corrige una entrada desde
// cualquier proyecto. Dos Iridium a la vez no se pisan, cada comprobación rechaza lo suyo sin tocar la carpeta, y lo que
// entra queda con su versión anterior, su proyecto y su porqué.
import { type ChildProcess, spawn } from 'node:child_process'
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'
import { createInterface } from 'node:readline'
import { build } from 'esbuild'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { ahoraDeHerramienta } from '../src/compartido/en-vivo'
import { guardarDesdeIa, leerBibliotecaParaIa } from '../src/main/app/biblioteca'
import { contextoMcp, privadoDeEstaPc } from '../src/main/app/mcp-iridium'
import { huellaDe } from '../src/main/core/biblioteca-cambios'
import {
  aplicarCambios,
  entradasParecidas,
  loPrivado,
  problemasNuevos,
  reglasPrivadas,
} from '../src/main/core/biblioteca-guardar'
import { responderMensaje } from '../src/main/core/mcp-iridium'
import type { Privado } from '../src/main/core/repaso'
import { CarpetaBiblioteca } from '../src/main/infra/biblioteca'
import { CandadoTomado, conCandado } from '../src/main/infra/candado'

const entrada = (titulo: string, o: { resumen?: string; fuente?: string; cuerpo?: string } = {}) =>
  [
    `# ${titulo}`,
    '',
    `**Resumen:** ${o.resumen ?? 'qué resuelve. Todos.'}`,
    '**Clase:** guía',
    '**Para:** todos',
    '**Se aplica:** siempre.',
    `**Fuente:** ${o.fuente ?? 'propia (D-1)'}`,
    '**Revisada:** 2026-12-28',
    '',
    o.cuerpo ?? 'Lo que hay que saber.',
    '',
    '## Dónde buscar más',
    '- Algo: https://ejemplo.com',
    '',
  ].join('\n')

const MAPAS = entrada('Diseñar un mapa', { resumen: 'cómo se arma un mapa de un juego.' })
let base: string
let carpeta: string
let semilla: string
beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-e83-'))
  carpeta = join(base, 'Biblioteca')
  semilla = join(base, 'semilla')
  await mkdir(join(carpeta, 'juegos'), { recursive: true })
  await mkdir(join(carpeta, 'diseno'), { recursive: true })
  await mkdir(join(semilla, 'recetas'), { recursive: true })
  await writeFile(join(carpeta, 'juegos', 'mapas.md'), MAPAS)
  await writeFile(join(carpeta, 'diseno', 'estilos.md'), entrada('Estilos para empezar'))
  await writeFile(join(semilla, 'recetas', 'una.md'), 'Los scripts de una app.')
})
afterEach(() => rm(base, { recursive: true, force: true, maxRetries: 5 }))

const nuevo = () => new CarpetaBiblioteca({ semilla, registrar: () => {} })

/** Todo lo que hay en la carpeta, con su texto. */
async function foto(): Promise<Record<string, string>> {
  const r: Record<string, string> = {}
  for (const e of await readdir(carpeta, { withFileTypes: true, recursive: true })) {
    if (!e.isFile()) continue
    const ruta = join(e.parentPath, e.name)
    r[relative(carpeta, ruta).replaceAll('\\', '/')] = await readFile(ruta, 'utf8')
  }
  return r
}

describe('dos Iridium sobre la misma carpeta', () => {
  let programa: string
  let armado: string
  const hijos: ChildProcess[] = []
  beforeAll(async () => {
    armado = await mkdtemp(join(tmpdir(), 'iridium-e83-programa-'))
    programa = join(armado, 'escritor.mjs')
    await build({
      entryPoints: [join(import.meta.dirname, 'e83-escritor-aparte.ts')],
      outfile: programa,
      bundle: true,
      platform: 'node',
      format: 'esm',
      logLevel: 'error',
    })
  })
  afterEach(() => {
    for (const h of hijos.splice(0)) h.kill('SIGKILL')
  })
  afterAll(() => rm(armado, { recursive: true, force: true, maxRetries: 5 }))

  type Contesta = { tipo: string; huella: string | null; texto?: string }
  /** Otro proceso, con su propia cola: lo que manda y lo que va contestando. */
  async function abrir() {
    const hijo = spawn(process.execPath, [programa], {
      stdio: ['pipe', 'pipe', 'inherit'],
      windowsHide: true,
    })
    hijos.push(hijo)
    const lineas = createInterface({ input: hijo.stdout })[Symbol.asyncIterator]()
    const leer = async () => JSON.parse((await lineas.next()).value ?? 'null') as Contesta
    await leer()
    return {
      hijo,
      leer,
      mandar: (o: Record<string, unknown>) => hijo.stdin.write(`${JSON.stringify({ carpeta, ...o })}\n`),
    }
  }

  it('corrigen la misma entrada a la vez, 25 rondas: entra una y la otra recibe que cambió', async () => {
    const dos = await Promise.all([abrir(), abrir()])
    const ruta = 'juegos/mapas.md'
    let huella = huellaDe(MAPAS)
    for (let i = 0; i < 25; i++) {
      const cuando = Date.now() + 25
      const textos = dos.map((_, n) => `Ronda ${i}, de ${n}.\n`)
      for (const [n, p] of dos.entries()) p.mandar({ ruta, texto: textos[n], huella, cuando })
      const r = await Promise.all(dos.map((p) => p.leer()))
      expect(r.map((x) => x.tipo).sort(), `ronda ${i}: ${JSON.stringify(r)}`).toEqual(['cambio', 'ok'])
      const gano = textos[r.findIndex((x) => x.tipo === 'ok')] ?? ''
      expect(await readFile(join(carpeta, ruta), 'utf8')).toBe(gano)
      huella = huellaDe(gano)
      expect(r.map((x) => x.huella)).toEqual([huella, huella])
    }
    // Cada una que entró, anotada una vez; y nada pasó por editado a mano.
    const cambios = (await nuevo().cambios(carpeta)).filter((c) => c.entrada === ruta)
    expect(cambios.map((c) => c.de)).toEqual(['a-mano', ...Array(25).fill('ia')])
  }, 60_000)

  it('matar uno a mitad de una escritura no traba al otro, y no se pierde nada', async () => {
    const ruta = 'juegos/mapas.md'
    const vivo = await abrir()
    for (let i = 0; i < 10; i++) {
      const muere = await abrir()
      const huella = huellaDe(await readFile(join(carpeta, ruta), 'utf8'))
      muere.mandar({ ruta, texto: `Corte ${i}`, huella, sinParar: true })
      await muere.leer()
      await new Promise((r) => setTimeout(r, 3 + i * 4))
      const cerrado = new Promise((r) => muere.hijo.once('exit', r))
      muere.hijo.kill('SIGKILL')
      await cerrado
      // Lo cortado se termina o se descarta; el que sigue lee, y escribe sobre lo que quedó.
      const desde = Date.now()
      await nuevo().notar(carpeta)
      const quedo = await readFile(join(carpeta, ruta), 'utf8')
      expect(quedo).toMatch(new RegExp(`^Corte ${i} \\d+\\n$`))
      vivo.mandar({ ruta, texto: `Vivo ${i}.\n`, huella: huellaDe(quedo) })
      expect((await vivo.leer()).tipo).toBe('ok')
      expect(Date.now() - desde).toBeLessThan(5000)
    }
    // `temporal` es donde se escribe: queda, vacía.
    const interna = (await foto()) as Record<string, string>
    expect(Object.keys(interna).filter((r) => /^\.iridium\/(?!versiones\/|cambios\.jsonl$)/.test(r))).toEqual(
      [],
    )
    const cambios = (await nuevo().cambios(carpeta)).filter((c) => c.entrada === ruta)
    expect(new Set(cambios.map((c) => c.id)).size).toBe(cambios.length)
    expect(cambios.filter((c) => c.de === 'a-mano')).toHaveLength(1)
  }, 60_000)

  it('el candado es de la carpeta, entre por donde entre; si nadie lo suelta, lo dice y no espera para siempre', async () => {
    let soltar = () => {}
    const tomado = new Promise<void>((listo) => {
      void conCandado(carpeta, () => {
        listo()
        return new Promise<void>((r) => {
          soltar = r
        })
      })
    })
    await tomado
    await expect(conCandado(`${carpeta.toUpperCase()}\\`, async () => 1, 60)).rejects.toThrow(CandadoTomado)
    expect(await conCandado(join(base, 'Otra'), async () => 2, 60)).toBe(2)
    soltar()
    expect(await conCandado(carpeta, async () => 3, 2000)).toBe(3)
  })
})

const PRIVADO: Privado = {
  carpetaProyectos: 'D:\\Cosas\\PROYECTOS',
  usuario: 'pepa',
  correo: 'pepa@correo.com',
  proyectos: ['Alfa', 'Beta Dos', 'Scripts'],
}
const guardar = (args: Record<string, unknown>, proyecto = 'Alfa') =>
  guardarDesdeIa({ escritor: nuevo(), carpeta, semilla, proyecto, privado: PRIVADO }, args)

describe('biblioteca_guardar', () => {
  const porque = 'lo probé en un juego'
  /** El conector de la conversación de un proyecto, sobre la misma carpeta. */
  const desde = (proyecto: string) =>
    contextoMcp(join(base, proyecto), {
      version: '1',
      biblioteca: async () => carpeta,
      numerar: async () => 'Q-1',
      frenteDeCopia: async () => null,
      guardarEnBiblioteca: (_, args) => guardar(args, proyecto),
    })
  const llamar = async (proyecto: string, name: string, args: Record<string, unknown>) =>
    (
      (await responderMensaje(
        { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } },
        desde(proyecto),
      )) as { result: { content: { text: string }[]; isError?: boolean } }
    ).result

  it('lo que suma un proyecto lo encuentra otro, sin reiniciar', async () => {
    const texto = entrada('Niebla que no parece humo', { resumen: 'la niebla de un paisaje.' })
    const r = await llamar('Alfa', 'biblioteca_guardar', { entrada: 'juegos/niebla.md', texto, porque })
    expect(r.isError, r.content[0]?.text).toBeUndefined()
    expect(r.content[0]?.text).toMatch(/^Entró `juegos\/niebla\.md`/)
    const b = await llamar('Beta', 'biblioteca_buscar', { texto: 'niebla' })
    expect(b.content[0]?.text).toContain('`juegos/niebla.md` — Niebla que no parece humo')
    const l = await llamar('Beta', 'biblioteca_leer', { entrada: 'juegos/niebla.md' })
    expect(l.content[0]?.text).toBe(texto)
    expect(l.content[1]?.text).toContain(huellaDe(texto))
  })

  it('con la huella que da biblioteca_leer se corrige una parte; queda la anterior, el proyecto y el porqué', async () => {
    const l = await llamar('Beta', 'biblioteca_leer', { entrada: 'juegos/mapas.md' })
    const huella = /: ([0-9a-f]{32}) /.exec(l.content[1]?.text ?? '')?.[1]
    const r = await llamar('Beta', 'biblioteca_guardar', {
      entrada: 'juegos/mapas.md',
      cambios: [{ antes: 'Lo que hay que saber.', despues: 'Primero, por dónde se camina ($& y $1).' }],
      huella,
      porque,
    })
    expect(r.content[0]?.text).toMatch(/^Se corrigió/)
    const ahora = MAPAS.replace('Lo que hay que saber.', () => 'Primero, por dónde se camina ($& y $1).')
    expect((await foto())['juegos/mapas.md']).toBe(ahora)
    const [ultima] = await nuevo().versiones(carpeta, 'juegos/mapas.md')
    expect(ultima).toMatchObject({ de: 'ia', proyecto: 'Beta', porque })
    expect((await foto())[`.iridium/versiones/juegos/mapas.md/${huella}.md`]).toBe(MAPAS)
    // Guardar otra vez lo mismo no anota nada.
    const antes = (await nuevo().cambios(carpeta)).length
    const otra = await guardar({ entrada: 'juegos/mapas.md', texto: ahora, huella: huellaDe(ahora), porque })
    expect(otra).toMatchObject({ ok: true, texto: expect.stringContaining('ya decía eso') })
    expect(await nuevo().cambios(carpeta)).toHaveLength(antes)
  })

  // Cada caso: qué manda y qué tiene que decir.
  const huella = huellaDe(MAPAS)
  const con = (cuerpo: string) => ({ entrada: 'juegos/nueva.md', texto: entrada('Nueva', { cuerpo }) })
  const casos: [string, Record<string, unknown>, RegExp][] = [
    ['una ruta con ..', { entrada: '../fuera.md', texto: entrada('X') }, /«\.\.\/fuera\.md» no es una ruta/],
    [
      'una ruta con .. en el medio',
      { entrada: 'juegos\\..\\..\\x.md', texto: entrada('X') },
      /no es una ruta/,
    ],
    ['un área que no hay', { entrada: 'cocina/pan.md', texto: entrada('X') }, /no es una ruta/],
    ['lo que lleva Iridium', { entrada: '.iridium/base.json', texto: '{}' }, /no es una ruta/],
    ['un .py', { entrada: 'juegos/mapas/medir.py', texto: 'print(1)' }, /es un programa/],
    [
      'una huella vieja',
      { entrada: 'juegos/mapas.md', texto: MAPAS, huella: 'a'.repeat(32) },
      /cambió desde que la leíste/,
    ],
    ['sin huella, una que ya está', { entrada: 'juegos/mapas.md', texto: MAPAS }, /ya está en la biblioteca/],
    ['huella de una que no está', { ...con('x'), huella }, /ya no está/],
    ['sin porqué', { ...con('x'), porque: ' ' }, /falta `porque`/],
    ['sin texto ni cambios', { entrada: 'juegos/nueva.md' }, /va `texto`/],
    [
      'un cambio que no encuentra lo suyo',
      { entrada: 'juegos/mapas.md', huella, cambios: [{ antes: 'No está', despues: '' }] },
      /el cambio 1 no se encuentra/,
    ],
    [
      'un cambio que está dos veces',
      { entrada: 'juegos/mapas.md', huella, cambios: [{ antes: '**', despues: '' }] },
      /más de una vez/,
    ],
    [
      'sin sus datos',
      { entrada: 'juegos/nueva.md', texto: '# Nueva\n\nTexto.' },
      /`juegos\/nueva\.md`: faltan sus datos de arriba: \*\*Resumen:/,
    ],
    [
      'sin título',
      { entrada: 'juegos/nueva.md', texto: entrada('X').slice(3) },
      /línea 1: la entrada empieza con su título/,
    ],
    [
      'un enlace a una que no existe',
      con('Ver [Ríos](juegos/rios.md).'),
      /enlaza a `juegos\/rios\.md`, que no existe/,
    ],
    [
      'un estilo que su entrada no nombra',
      { entrada: 'diseno/estilos/papel.css', texto: ':root { --a: 1 }' },
      /`diseno\/estilos\.md`: no nombra/,
    ],
    [
      'un programa que no está',
      con('Corre `juegos/nueva/medir.py`.'),
      /nombra `juegos\/nueva\/medir\.py`, que no existe/,
    ],
    [
      'lo investigado sin decir si se probó',
      {
        entrada: 'juegos/nueva.md',
        texto: entrada('Nueva', { fuente: 'propia, una investigación con sus enlaces' }),
      },
      /sin probar/,
    ],
    [
      'una ruta sola a una que no existe',
      con('Ver `juegos/rios.md`.'),
      /nombra `juegos\/rios\.md`, que no existe/,
    ],
    [
      'una investigación sin su enlace',
      {
        entrada: 'juegos/nueva.md',
        texto: entrada('Nueva', { fuente: 'propia, una investigación · sin probar' }),
      },
      /lleva el enlace/,
    ],
    [
      'lo de afuera dicho como propio, sin marca',
      {
        entrada: 'juegos/nueva.md',
        texto: entrada('Nueva', { fuente: 'propia, investigada en https://ejemplo.com' }),
      },
      /sin probar/,
    ],
    ['una contraseña', con('Entra con password=caballo.'), /una clave, en la línea 10/],
    ['una contraseña contada', con('La contraseña es Perro2024.'), /una clave/],
    ['una sesión', con('Manda `Authorization: Bearer abc123def456ghi789`.'), /una clave/],
    ['una clave en una dirección', con('Baja de https://pepe:secreto1@sitio.com/x.'), /una clave/],
    ['una ruta de red', con('Está en `\\\\servidor\\juegos`.'), /una ruta de la PC/],
    ['el nombre de un proyecto', con('Salió de alfa.'), /el nombre de un proyecto, en la línea 10/],
    ['un nombre con otra forma', con('Está en `beta-dos`.'), /el nombre de un proyecto, en la línea 10/],
    [
      'un nombre partido en dos renglones',
      con('Salió de Beta\nDos.'),
      /el nombre de un proyecto, en la línea 10/,
    ],
    [
      'un proyecto en la ruta',
      { entrada: 'juegos/alfa.md', texto: entrada('Nueva') },
      /el nombre de un proyecto, en la ruta/,
    ],
    ['la carpeta de proyectos', con('En d:/cosas/proyectos/x.'), /una ruta de la PC, en la línea 10/],
    ['la carpeta del usuario', con('En C:\\Users\\pepa\\x.'), /una ruta de la PC/],
    ['cualquier ruta', con('Está en `E:\\Juegos\\mapa.uasset`.'), /una ruta de la PC/],
    ['un correo', con('Escribe a pepa@correo.com.'), /un correo, en la línea 10/],
    ['otro correo', con('Escribe a alguien@estudio.dev.'), /un correo/],
    ['una clave', con(`Usa ghp_${'a1'.repeat(18)}.`), /una clave, en la línea 10/],
    [
      'una clave en el porqué',
      { ...con('x'), porque: `con ghp_${'a1'.repeat(18)}` },
      /una clave, en `porque`/,
    ],
  ]
  for (const [caso, args, dice] of casos)
    it(`no entra ${caso}, lo dice y no cambia nada`, async () => {
      await nuevo().notar(carpeta)
      const antes = await foto()
      const r = await guardar({ porque, ...args })
      expect(r.ok, r.texto).toBe(false)
      expect(r.texto).toMatch(dice)
      expect(await foto()).toEqual(antes)
    })

  it('lo privado se dice por su clase y su línea, sin repetirlo', async () => {
    const r = await guardar({ ...con('Salió de Alfa, de pepa@correo.com.'), porque })
    expect(r.texto).not.toMatch(/pepa|correo\.com|Salió/)
  })

  it('una entrada con su estilo entra de a uno: primero la entrada, que avisa cuál falta', async () => {
    const texto = entrada('Papeles', { cuerpo: 'Copia `diseno/papeles/papel.css`.' })
    const r = await guardar({ entrada: 'diseno/papeles.md', texto, porque })
    expect(r.ok, r.texto).toBe(true)
    expect(r.texto).toContain('Nombra `diseno/papeles/papel.css`, que todavía no está')
    const css = '/* Papel\n   Cuándo: siempre */\n:root {\n  --fondo: #fff;\n}\n'
    const e = await guardar({ entrada: 'diseno/papeles/papel.css', texto: css, porque })
    expect(e.ok, e.texto).toBe(true)
    expect(
      (await leerBibliotecaParaIa(carpeta))?.find((x) => x.ruta === 'diseno/papeles.md')?.archivos,
    ).toHaveLength(1)
  })

  it('una nueva que trata lo mismo entra, y nombra la que ya estaba', async () => {
    const r = await guardar({
      entrada: 'juegos/hacer-mapas.md',
      texto: entrada('Cómo diseñar mapas'),
      porque,
    })
    expect(r.ok).toBe(true)
    expect(r.texto).toContain('- `juegos/mapas.md` — Diseñar un mapa')
    // Las que no comparten palabras también se nombran, para que compare quien lee.
    expect(r.texto).toContain('- `diseno/estilos.md` — Estilos para empezar')
    expect(r.texto.match(/juegos\/mapas\.md/g)).toHaveLength(1)
    const otra = await guardar({
      entrada: 'desarrollo/colas.md',
      texto: entrada('Colas de mensajes'),
      porque,
    })
    expect(otra.texto).toContain('Ninguna se le parece')
    expect(otra.texto).toContain('- `juegos/mapas.md` — Diseñar un mapa')
  })

  it('lo investigado entra con sus enlaces y si se probó; al buscarla y leerla se ve sin probar', async () => {
    const fuente = 'https://ejemplo.com/niebla, licencia CC BY 4.0 · sin probar'
    const r = await guardar({ entrada: 'juegos/niebla.md', texto: entrada('Niebla', { fuente }), porque })
    expect(r.ok, r.texto).toBe(true)
    expect((await llamar('Beta', 'biblioteca_buscar', { texto: 'niebla' })).content[0]?.text).toContain(
      'sin probar',
    )
    const l = await llamar('Beta', 'biblioteca_leer', { entrada: 'juegos/niebla.md' })
    expect(l.content[1]?.text).toMatch(/^Sin probar/)
    const probada = await guardar({
      entrada: 'juegos/niebla.md',
      cambios: [{ antes: '· sin probar', despues: '· probada en un proyecto' }],
      huella: huellaDe(entrada('Niebla', { fuente })),
      porque,
    })
    expect(probada.ok, probada.texto).toBe(true)
  })

  it('la licencia de lo de afuera vale por su nombre; si falta algo, dice qué', async () => {
    const con = (fuente: string, n: string) =>
      guardar({ entrada: `juegos/${n}.md`, texto: entrada('Niebla', { fuente }), porque })
    for (const [i, l] of [
      '(MIT)',
      'https://ocw.mit.edu/x (MIT)',
      'BSD 3-Clause',
      '(CC BY 4.0)',
      'Apache 2.0',
      'licencia propia',
      'sin licencia',
      '[CC BY 4.0](https://ejemplo.com/licencia)',
      '[licencia MIT](https://ejemplo.com/licencia)',
      'sin licencia para copiar',
    ].entries()) {
      const r = await con(`https://ejemplo.com/niebla ${l} · sin probar`, `niebla-${i}`)
      expect(r.ok, r.texto).toBe(true)
    }
    for (const f of [
      'Curso del MIT, https://ejemplo.com/a',
      'La BSD conference https://ejemplo.com/a',
      'https://ejemplo.com/licencias-de-musica',
      '[Licencias de música](https://ejemplo.com/x)',
      'Cómo licenciar un juego, https://ejemplo.com/x',
      '[La licencia de tu juego](https://ejemplo.com/x)',
      '[Licensing music](https://ejemplo.com/x)',
      '[GPL explicada](https://ejemplo.com/x)',
      '«Copyright para músicos», https://ejemplo.com/x',
      'Licencia y derechos en los juegos, https://ejemplo.com/x',
      'MIT OpenCourseWare (https://ocw.mit.edu/x), MIT',
    ])
      expect((await con(`${f} · sin probar`, 'niebla')).texto).toContain('le falta la licencia')
    const sinLicencia = await con('https://ejemplo.com/niebla · sin probar', 'niebla')
    expect(sinLicencia.texto).toContain('le falta la licencia')
    expect(sinLicencia.texto).not.toContain('le falta el enlace')
    const sinEnlace = await con('el blog de alguien (MIT) · sin probar', 'niebla')
    expect(sinEnlace.texto).toContain('le falta el enlace')
    expect(sinEnlace.texto).not.toContain('le falta la licencia')
  })

  it('sin la carpeta, no se empieza otra', async () => {
    await rm(carpeta, { recursive: true })
    expect(await guardar({ ...con('x'), porque })).toMatchObject({ ok: false })
    expect(await readdir(base)).toEqual(['semilla'])
  })

  it('mientras trabaja se ve «Escribiendo en la biblioteca»', () => {
    expect(ahoraDeHerramienta('mcp__iridium__biblioteca_guardar', {})).toBe('Escribiendo en la biblioteca')
  })
})

describe('lo que se comprueba', () => {
  it('lo que ya estaba mal no frena una corrección; solo lo nuevo', () => {
    const mala = '# Vieja\n\n**Clase:** guía\n**Para:** todos\n'
    const mejor = '# Vieja\n\n**Resumen:** algo.\n**Clase:** guía\n**Para:** todos\n'
    const hay = new Map([['juegos/vieja.md', mala]])
    const con = (t: string) =>
      problemasNuevos(hay, new Map([['juegos/vieja.md', t]]), 'juegos/vieja.md').problemas
    expect(con(mejor)).toEqual([])
    expect(con(mala.replace('**Para:** todos\n', ''))).not.toEqual([])
  })

  it('los cambios van en orden, y no importa si el archivo tiene otros finales de línea', () => {
    expect(
      aplicarCambios('uno\r\ndos\r\ntres', [
        { antes: 'uno\ndos', despues: 'dos' },
        { antes: 'dos\n', despues: '' },
      ]),
    ).toEqual({ texto: 'tres' })
    expect(aplicarCambios('aaa', [{ antes: 'aa', despues: 'b' }])).toHaveProperty('error')
  })

  it('una clave se reconoce de las formas en que se suele escribir', () => {
    const reglas = reglasPrivadas({ proyectos: [] }, '')
    for (const t of [
      'La clave es Tr0mp0Az8l',
      'clave: Tr0mp0Az8l',
      'pass=trompo99x',
      'psql --password trompoazul',
      'Authorization: Basic cGVwZTpzZWNyZXRv',
      'El PIN es 4821',
      'password = "trompoazul"',
    ])
      expect(
        loPrivado(t, reglas).map((x) => x.que),
        t,
      ).toContain('una clave')
  })

  it('lo que parece privado y no lo es, pasa', () => {
    const reglas = reglasPrivadas(PRIVADO, 'Los scripts de una app')
    for (const t of [
      'https://ejemplo.com/Users/x y http://a.org',
      'git@github.com:alguien/algo.git',
      'nombre@example.com, icono@2x.png y @types/node',
      'C:\\Program Files\\Epic Games y C:/Windows/System32',
      'C:\\Users\\<usuario>\\AppData, C:\\Users\\Public y %LOCALAPPDATA%\\Alfabeto',
      'los scripts del proyecto, y el alfabeto',
      'const token = leerToken()',
      'password: string, password = process.env.CLAVE y password=<tu contraseña>',
      'La contraseña es obligatoria. Contraseña: la que elige el usuario',
      'password: z.string().min(8), password = form.password.value',
      'https://usuario:clave@ejemplo.com, la clave es el orden, y Basic authentication',
      'Bearer <token> y https://ejemplo.com:8080/a@b',
      "'\\\\n' y ~/.config/algo",
    ])
      expect(loPrivado(t, reglas), t).toEqual([])
  })

  it('ninguna entrada de las que trae la app tiene algo que hoy se rechazaría', async () => {
    const reales = (await leerBibliotecaParaIa(join('recursos', 'biblioteca'))) ?? []
    const reglas = reglasPrivadas({ proyectos: [] }, '')
    for (const e of reales) expect(loPrivado(e.texto, reglas), e.ruta).toEqual([])
  })

  it('entre las entradas de verdad, una guía nueva encuentra la suya y no nombra a medio mundo', async () => {
    const reales = (await leerBibliotecaParaIa(join('recursos', 'biblioteca'))) ?? []
    const hay = new Map(reales.map((e) => [e.ruta, e.texto]))
    const con = (ruta: string, titulo: string, resumen: string) =>
      entradasParecidas(ruta, entrada(titulo, { resumen }), hay).map((x) => x.ruta)
    expect(con('juegos/diseno-de-mapas.md', 'Cómo diseñar un buen mapa', 'el mapa de un juego')).toContain(
      'juegos/mapas.md',
    )
    expect(
      con('recetas/tests-ocultos.md', 'Pruebas que no abren ventanas', 'las pruebas, escondidas'),
    ).toContain('recetas/pruebas-sin-ventanas.md')
    expect(con('desarrollo/pagos.md', 'Cobrar con tarjeta', 'cómo se cobra en una tienda')).toEqual([])
    const cuantas = reales.map((e) => entradasParecidas(e.ruta, e.texto, hay).length)
    if (process.env.VER)
      for (const [i, e] of reales.entries())
        if (cuantas[i])
          console.log(
            e.ruta,
            entradasParecidas(e.ruta, e.texto, hay).map((x) => x.ruta),
          )
    // «Una o dos»: con las páginas nuevas de juegos, que sí tratan temas vecinos, el promedio pasó de 1,3 a 2.
    expect(cuantas.reduce((a, b) => a + b, 0) / reales.length).toBeLessThan(2.5)
  })

  it('los nombres salen de la carpeta de proyectos y sus fichas; Iridium no es privado', async () => {
    const raiz = join(base, 'PROYECTOS')
    for (const n of ['Gamma', 'uno', '.iridium']) await mkdir(join(raiz, n), { recursive: true })
    await writeFile(join(raiz, 'uno', '.proyecto.json'), JSON.stringify({ nombre: 'Delta Azul' }))
    await writeFile(join(raiz, 'Gamma', '.proyecto.json'), JSON.stringify({ nombre: 'Iridium' }))
    const p = await privadoDeEstaPc(raiz, join(raiz, 'uno'))
    expect(p.proyectos.sort()).toEqual(['Delta Azul', 'Gamma', 'uno'])
    expect(p.carpetaProyectos).toBe(raiz)
    expect((await privadoDeEstaPc(raiz, join(raiz, '.iridium', 'Ideas'), false)).proyectos).not.toContain(
      'Ideas',
    )
  })
})
