// T-295 (D-374): la IA de otro proyecto le deja un pedido a Iridium con `pedir_a_iridium` del conector. El pedido va a
// las ideas sueltas (`sueltas.md` de la carpeta Ideas) con `Idea: pedido` y `De:` el proyecto; en Ideas se ve «Pedido
// de …» con su filtro, y al moverlo a un proyecto se va el `De:`.
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { contarPorFiltro, entraEnFiltro, type IdeaVista, marcaDePedido } from '../src/compartido/ideas'
import { anotarPedido, ideasDeProyecto, lugarDeSueltas, moverIdea } from '../src/main/app/ideas'
import { nombreDeProyecto, pedirAIridium } from '../src/main/app/mcp-iridium'
import { reglaTrabajo } from '../src/main/core/control/trabajo'
import { agregarIdea, cambiarEstado, ideasDe, limpiarDato } from '../src/main/core/ideas'
import { type ContextoMcp, HERRAMIENTAS, responderMensaje } from '../src/main/core/mcp-iridium'
import { leerTrabajo } from '../src/main/core/trabajo'

const HOY = new Date(2026, 11, 21)
const README = '# Documentación\n\n**Framework:** 2026-11-01\n'

const PEDIDO = `# Ideas sueltas

## T-4 — Los plugins leen el portapapeles
Estado: nueva · Idea: pedido · Fecha: 2026-12-21 · De: Alfa
Alfa necesita pegar capturas desde su plugin.
`

describe('el formato', () => {
  it('lee `Idea: pedido` y `De:`', () => {
    const [i] = leerTrabajo(PEDIDO).items
    expect(i?.idea).toBe('pedido')
    expect(i?.de).toBe('Alfa')
    expect(i?.texto).toBe('Alfa necesita pegar capturas desde su plugin.')
  })

  it('en la lista es un pedido de Alfa, con su texto', () => {
    const [i] = ideasDe(leerTrabajo(PEDIDO).items)
    expect(i).toMatchObject({
      codigo: 'T-4',
      de: 'pedido',
      pedidoDe: 'Alfa',
      estado: 'sin-evaluar',
      enlace: null,
    })
    expect(marcaDePedido(i as IdeaVista)).toBe('Pedido de Alfa')
    expect(marcaDePedido({ pedidoDe: null })).toBe('Pedido de otro proyecto')
  })

  it('el filtro Pedidos muestra solo los pedidos sin hacer; también cuentan como ideas sin evaluar', () => {
    const base = { titulo: 't', fecha: null, enlace: null, texto: '', conNota: false }
    const ideas: IdeaVista[] = [
      { ...base, codigo: 'T-1', de: 'pedido', pedidoDe: 'Alfa', estado: 'sin-evaluar' },
      { ...base, codigo: 'T-2', de: 'pedido', pedidoDe: 'Beta', estado: 'hecha' },
      { ...base, codigo: 'T-3', de: 'usuario', estado: 'sin-evaluar' },
      { ...base, codigo: 'T-5', de: 'enlace', enlace: 'https://a.b', estado: 'sin-evaluar' },
    ]
    expect(ideas.filter((i) => entraEnFiltro(i, 'pedidos')).map((i) => i.codigo)).toEqual(['T-1'])
    expect(contarPorFiltro(ideas)).toMatchObject({ pedidos: 1, 'sin-evaluar': 2, todo: 3, hechas: 1 })
  })

  it('al anotarlo, `De:` va en la línea de datos, sin romperla', () => {
    const { texto } = agregarIdea(
      '',
      {
        titulo: 'Un pedido',
        de: 'pedido',
        fecha: '2026-12-21',
        pedidoDe: 'Alfa · *Beta*',
        texto: 'Porque sí',
      },
      '# Ideas sueltas',
    )
    expect(texto).toBe(
      '# Ideas sueltas\n\n## T-1 — Un pedido\nEstado: nueva · Idea: pedido · Fecha: 2026-12-21 · De: Alfa Beta\nPorque sí\n',
    )
    expect(limpiarDato('  Mi_proyecto ')).toBe('Mi proyecto')
  })

  it('aprobarlo no le cambia el tipo ni el proyecto', () => {
    const aprobado = cambiarEstado(PEDIDO, 'T-4', 'pendiente') ?? ''
    expect(aprobado).toContain('Estado: pendiente · Idea: pedido · Fecha: 2026-12-21 · De: Alfa')
  })

  it('el control lo acepta, y marca un `De:` fuera de un pedido', () => {
    const avisos = (trabajo: string) =>
      reglaTrabajo({ estados: [], trabajo, respuestas: new Map(), documentos: [], frentes: [] }).map(
        (a) => a.texto,
      )
    expect(avisos(PEDIDO)).toEqual([])
    expect(avisos(PEDIDO.replace('Idea: pedido', 'Idea: pedidos'))).toEqual([
      expect.stringContaining('(usuario, IA, enlace o pedido)'),
      expect.stringContaining('«De:» es solo de un pedido'),
    ])
  })
})

describe('el conector', () => {
  const ctx = (pedir: ContextoMcp['pedir']): ContextoMcp => ({
    version: '9.9.9',
    biblioteca: async () => null,
    tipo: async () => 'app',
    revisar: async () => null,
    anotar: async () => ({ ok: true, texto: '' }),
    pedir,
    enlaces: async () => ({ ok: true, texto: '' }),
  })

  it('ofrece pedir_a_iridium, con título y texto obligatorios', () => {
    const h = HERRAMIENTAS.find((x) => x.name === 'pedir_a_iridium')
    expect(h?.inputSchema.required).toEqual(['titulo', 'texto'])
  })

  it('la llamada llega a pedir con lo que mandó la IA, y un error vuelve como error', async () => {
    const llegaron: Record<string, unknown>[] = []
    const r = (await responderMensaje(
      {
        jsonrpc: '2.0',
        id: 1,
        method: 'tools/call',
        params: { name: 'pedir_a_iridium', arguments: { titulo: 'X', texto: 'Y' } },
      },
      ctx(async (a) => {
        llegaron.push(a)
        return { ok: false, texto: 'No' }
      }),
    )) as { result: { content: { text: string }[]; isError?: boolean } }
    expect(llegaron).toEqual([{ titulo: 'X', texto: 'Y' }])
    expect(r.result).toEqual({ content: [{ type: 'text', text: 'No' }], isError: true })
  })
})

describe('en el disco', () => {
  let raiz: string
  let ideas: string
  let alfa: string
  beforeEach(async () => {
    raiz = await mkdtemp(join(tmpdir(), 'iridium-t295-'))
    ideas = join(raiz, 'Ideas')
    alfa = join(raiz, 'Alfa')
    await mkdir(ideas)
    await mkdir(join(alfa, 'docs'), { recursive: true })
    await writeFile(join(alfa, 'docs', 'README.md'), README)
  })
  afterEach(() => rm(raiz, { recursive: true, force: true }))

  it('el pedido llega a sueltas.md con el nombre de la ficha y se ve en Ideas', async () => {
    await writeFile(
      join(alfa, '.proyecto.json'),
      JSON.stringify({ version: 1, estado: 'idea', nombre: 'Alfa Uno' }),
    )
    const r = await pedirAIridium(
      alfa,
      ideas,
      { titulo: 'Los plugins leen el portapapeles', texto: 'Para pegar.' },
      HOY,
    )
    expect(r.ok).toBe(true)
    expect(r.texto).toContain('T-1')
    expect(r.texto).toContain('«Pedido de Alfa Uno»')
    expect(await readFile(join(ideas, 'sueltas.md'), 'utf8')).toBe(
      '# Ideas sueltas\n\n## T-1 — Los plugins leen el portapapeles\n' +
        'Estado: nueva · Idea: pedido · Fecha: 2026-12-21 · De: Alfa Uno\nPara pegar.\n',
    )
    const lista = await ideasDeProyecto(lugarDeSueltas(ideas))
    expect(lista.tipo === 'ok' && lista.ideas.map((i) => [i.de, i.pedidoDe])).toEqual([
      ['pedido', 'Alfa Uno'],
    ])
  })

  it('sin ficha, el nombre es el de la carpeta', async () => {
    expect(await nombreDeProyecto(alfa)).toBe('Alfa')
  })

  it('se suma al final, sin tocar las otras ideas sueltas', async () => {
    await writeFile(join(ideas, 'sueltas.md'), PEDIDO)
    const r = await anotarPedido(lugarDeSueltas(ideas), { titulo: 'Otro', texto: 'Algo', de: 'Beta' }, HOY)
    expect(r).toEqual({ tipo: 'ok', codigo: 'T-5' })
    const texto = await readFile(join(ideas, 'sueltas.md'), 'utf8')
    expect(texto.startsWith(PEDIDO.trimEnd())).toBe(true)
    expect(texto).toContain(
      '## T-5 — Otro\nEstado: nueva · Idea: pedido · Fecha: 2026-12-21 · De: Beta\nAlgo\n',
    )
  })

  it('no anota sin título, con un título largo ni sin texto', async () => {
    const l = lugarDeSueltas(ideas)
    const pedir = (titulo: string, texto: string) => anotarPedido(l, { titulo, texto, de: 'Alfa' }, HOY)
    expect(await pedir('  ', 'x')).toMatchObject({
      tipo: 'error',
      mensaje: expect.stringContaining('título'),
    })
    expect(await pedir('a'.repeat(81), 'x')).toMatchObject({
      tipo: 'error',
      mensaje: expect.stringContaining('80'),
    })
    expect(await pedir('Algo', ' ')).toMatchObject({
      tipo: 'error',
      mensaje: expect.stringContaining('texto'),
    })
    await expect(readFile(join(ideas, 'sueltas.md'), 'utf8')).rejects.toThrow()
  })

  it('sin carpeta Ideas, o desde la misma carpeta Ideas, no anota y lo dice', async () => {
    expect(await pedirAIridium(alfa, null, { titulo: 'A', texto: 'B' })).toMatchObject({ ok: false })
    const mismo = await pedirAIridium(`${ideas}\\`, ideas, { titulo: 'A', texto: 'B' })
    expect(mismo).toMatchObject({ ok: false, texto: expect.stringContaining('sueltas.md') })
  })

  it('al moverlo a un proyecto sigue siendo un pedido, sin `De:`: queda «de otro proyecto»', async () => {
    await writeFile(join(ideas, 'sueltas.md'), PEDIDO)
    const r = await moverIdea(lugarDeSueltas(ideas), 'T-4', alfa)
    expect(r).toEqual({ tipo: 'ok', codigo: 'T-1' })
    const trabajo = await readFile(join(alfa, 'docs', 'trabajo.md'), 'utf8')
    expect(trabajo).toContain(
      '## T-1 — Los plugins leen el portapapeles\nEstado: nueva · Idea: pedido · Fecha: 2026-12-21\n',
    )
    expect(trabajo).toContain('Alfa necesita pegar capturas desde su plugin.')
    const lista = await ideasDeProyecto(alfa)
    const [i] = lista.tipo === 'ok' ? lista.ideas : []
    expect(i && marcaDePedido(i)).toBe('Pedido de otro proyecto')
    expect(await readFile(join(ideas, 'sueltas.md'), 'utf8')).not.toContain('T-4')
  })
})
