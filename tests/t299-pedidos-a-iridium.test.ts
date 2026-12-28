// T-299 (D-378): si esta PC tiene el proyecto de Iridium, `pedir_a_iridium` deja el pedido en su `docs/trabajo.md` sin
// `De:` (el repo no nombra otros proyectos, D-082) y el nombre del que pidió queda en los datos de esta PC
// (`pedidos.json`); en sus Ideas se ve «Pedido de …». Sin ese proyecto, sigue yendo a las sueltas (D-374).
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { marcaDePedido } from '../src/compartido/ideas'
import { ideasDeProyecto, nombresDePedidos } from '../src/main/app/ideas'
import { contextoMcp, type IridiumEnEstaPc, pedirAIridium } from '../src/main/app/mcp-iridium'

const HOY = new Date(2026, 11, 21)
const README = '# Documentación\n\n**Framework:** 2026-11-01\n'
const TRABAJO = '# Trabajo\n\n## T-7 — Algo de antes\nEstado: pendiente · Fecha: 2026-12-01\nTexto.\n'

describe('los pedidos al proyecto de Iridium', () => {
  let raiz: string
  let ideas: string
  let alfa: string
  let codigo: string
  let iridium: IridiumEnEstaPc
  beforeEach(async () => {
    raiz = await mkdtemp(join(tmpdir(), 'iridium-t299-'))
    ideas = join(raiz, 'Ideas')
    alfa = join(raiz, 'Alfa')
    codigo = join(raiz, 'Codigo')
    await mkdir(ideas)
    await mkdir(join(alfa, 'docs'), { recursive: true })
    await mkdir(join(codigo, 'docs'), { recursive: true })
    await writeFile(join(alfa, 'docs', 'README.md'), README)
    await writeFile(join(codigo, 'docs', 'README.md'), README)
    await writeFile(join(codigo, 'docs', 'trabajo.md'), TRABAJO)
    iridium = {
      carpeta: codigo,
      numerar: async () => 'T-300',
      nombres: nombresDePedidos(join(raiz, 'datos', 'pedidos.json')),
    }
  })
  afterEach(() => rm(raiz, { recursive: true, force: true }))

  it('llega a su trabajo.md sin el nombre, con el número de Iridium, y no toca las sueltas', async () => {
    const r = await pedirAIridium(
      alfa,
      ideas,
      { titulo: 'Comentar una pizarra', texto: 'Para señalar un nodo.' },
      HOY,
      iridium,
    )
    expect(r).toMatchObject({ ok: true, texto: expect.stringContaining('T-300') })
    expect(r.texto).toContain('«Pedido de Alfa»')
    expect(r.texto).toContain('proyecto de Iridium')
    const trabajo = await readFile(join(codigo, 'docs', 'trabajo.md'), 'utf8')
    expect(trabajo.startsWith(TRABAJO.trimEnd())).toBe(true)
    expect(trabajo).toContain(
      '## T-300 — Comentar una pizarra\nEstado: nueva · Idea: pedido · Fecha: 2026-12-21\nPara señalar un nodo.\n',
    )
    expect(trabajo).not.toContain('Alfa')
    await expect(readFile(join(ideas, 'sueltas.md'), 'utf8')).rejects.toThrow()
  })

  it('el nombre queda en los datos de esta PC y sus Ideas lo muestran; sin ellos, «de otro proyecto»', async () => {
    await pedirAIridium(alfa, ideas, { titulo: 'Comentar una pizarra', texto: 'Algo.' }, HOY, iridium)
    const guardado = JSON.parse(await readFile(join(raiz, 'datos', 'pedidos.json'), 'utf8'))
    expect(Object.values(guardado)).toEqual([{ 'T-300': 'Alfa' }])
    const con = await ideasDeProyecto(codigo, iridium.nombres)
    const pedido = con.tipo === 'ok' ? con.ideas.find((i) => i.codigo === 'T-300') : undefined
    expect(pedido && marcaDePedido(pedido)).toBe('Pedido de Alfa')
    const sin = await ideasDeProyecto(codigo)
    const otro = sin.tipo === 'ok' ? sin.ideas.find((i) => i.codigo === 'T-300') : undefined
    expect(otro && marcaDePedido(otro)).toBe('Pedido de otro proyecto')
    // Los nombres son de esa carpeta: en otro proyecto con el mismo código no se mezclan.
    expect(await iridium.nombres.de(alfa)).toEqual({})
  })

  it('dos pedidos seguidos guardan los dos nombres', async () => {
    let n = 300
    const dos = { ...iridium, numerar: async () => `T-${n++}` }
    await Promise.all([
      pedirAIridium(alfa, ideas, { titulo: 'Uno', texto: 'a' }, HOY, dos),
      pedirAIridium(join(raiz, 'Beta'), ideas, { titulo: 'Dos', texto: 'b' }, HOY, dos),
    ])
    expect(await iridium.nombres.de(codigo)).toEqual({
      'T-300': expect.any(String),
      'T-301': expect.any(String),
    })
  })

  it('desde la conversación del propio Iridium no se pide: se anota como trabajo', async () => {
    const r = await pedirAIridium(`${codigo}\\`, ideas, { titulo: 'A', texto: 'B' }, HOY, iridium)
    expect(r).toMatchObject({ ok: false, texto: expect.stringContaining('anotar_trabajo') })
  })

  it('sin el proyecto de Iridium (o sin su framework), sigue yendo a las sueltas con el nombre', async () => {
    const sinIridium = await pedirAIridium(alfa, ideas, { titulo: 'Uno', texto: 'a' }, HOY, null)
    expect(sinIridium.ok).toBe(true)
    await rm(join(codigo, 'docs', 'README.md'))
    const sinFramework = await pedirAIridium(alfa, ideas, { titulo: 'Dos', texto: 'b' }, HOY, iridium)
    expect(sinFramework.ok).toBe(true)
    const sueltas = await readFile(join(ideas, 'sueltas.md'), 'utf8')
    expect(sueltas).toContain('## T-1 — Uno\nEstado: nueva · Idea: pedido · Fecha: 2026-12-21 · De: Alfa\n')
    expect(sueltas).toContain('## T-2 — Dos\n')
  })

  it('el conector numera con la cuenta del proyecto de Iridium, no con la del que pide', async () => {
    const pedidas: string[] = []
    const ctx = contextoMcp(alfa, {
      version: '1.0.0',
      biblioteca: async () => raiz,
      numerar: async (carpeta) => {
        pedidas.push(carpeta)
        return 'T-310'
      },
      frenteDeCopia: async () => null,
      carpetaIdeas: async () => ideas,
      iridium: { carpeta: codigo, nombres: iridium.nombres },
      hoy: () => HOY,
    })
    const r = await ctx.pedir({ titulo: 'Algo', texto: 'Porque sí.' })
    expect(r.ok).toBe(true)
    expect(pedidas).toEqual([codigo])
    expect(await readFile(join(codigo, 'docs', 'trabajo.md'), 'utf8')).toContain('## T-310 — Algo')
  })
})
