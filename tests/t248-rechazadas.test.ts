// El porqué de una idea rechazada y las viejas plegadas (T-248): cómo se guarda y se lee, cuáles se pliegan, que al
// volver o mudarse no lo arrastre, y el control.
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { lineaDeRechazo, rechazadaVieja, rechazoDe, sinRecomendacion } from '../src/compartido/ideas'
import { cambiarEstadoIdea, lugarDeSueltas, motivoDeRechazo, moverIdea } from '../src/main/app/ideas'
import type { ArchivosControl } from '../src/main/core/control/tipos'
import { reglaTrabajo } from '../src/main/core/control/trabajo'

const DIA = new Date(2026, 11, 22, 10)
const TRABAJO = `# Trabajo

## T-1 — Dictado
Estado: nueva · Idea: usuario · Fecha: 2026-11-05

## T-2 — El Mapa como una red
Estado: nueva · Idea: IA · Fecha: 2026-11-06
Con flechas.
Comentario el 2026-12-01: ¿con flechas?

## T-3 — Otra
Estado: descartado · Idea: usuario
Rechazada por el usuario.
`

it('la línea se lee, con y sin motivo, y no se muestra con el texto', () => {
  expect(rechazoDe(lineaDeRechazo('2026-12-22'))).toEqual({ fecha: '2026-12-22', motivo: null })
  expect(lineaDeRechazo('2026-12-22', ' muy\n## T-9 — caro ')).toBe(
    'Rechazada el 2026-12-22: muy ## T-9 — caro',
  )
  expect(rechazoDe('Con flechas.\nRechazada el 2026-12-22: muy caro')?.motivo).toBe('muy caro')
  expect(rechazoDe('Rechazada por el usuario.')).toBeNull()
  expect(sinRecomendacion('Con flechas.\nRechazada el 2026-12-22: muy caro')).toBe('Con flechas.')
})

it('se pliega pasado un mes del rechazo; sin ese día, cuenta desde que se anotó', () => {
  const con = (texto: string, fecha: string | null = '2026-01-01') =>
    rechazadaVieja({ estado: 'rechazada', texto, fecha }, DIA)
  expect(con('Rechazada el 2026-11-22: no')).toBe(false)
  expect(con('Rechazada el 2026-11-21: no')).toBe(true)
  expect(con('Descartada el 2026-12-10 (Q-1): repetida')).toBe(false)
  expect(con('Rechazada por el usuario.')).toBe(true)
  expect(con('', null)).toBe(false)
  expect(rechazadaVieja({ estado: 'sin-evaluar', texto: '', fecha: '2026-01-01' }, DIA)).toBe(false)
})

describe('en el disco', () => {
  let raiz: string
  let alfa: string
  const leer = () => readFile(join(alfa, 'docs/trabajo.md'), 'utf8')
  beforeEach(async () => {
    raiz = await mkdtemp(join(tmpdir(), 'iridium-t248-'))
    alfa = join(raiz, 'Alfa')
    await mkdir(join(alfa, 'docs'), { recursive: true })
    await writeFile(join(alfa, 'docs/README.md'), '# Docs\n\n**Framework:** 2026-11-16\n')
    await writeFile(join(alfa, 'docs/trabajo.md'), TRABAJO)
  })
  afterEach(() => rm(raiz, { recursive: true, force: true }))

  it('rechazar anota el día; el motivo se suma, se cambia y se saca; al volver no queda nada', async () => {
    await cambiarEstadoIdea(alfa, 'T-2', 'descartado', DIA)
    expect(await leer()).toContain('¿con flechas?\nRechazada el 2026-12-22 por el usuario.\n\n## T-3')
    expect(await motivoDeRechazo(alfa, 'T-2', 'ya está el Mapa')).toEqual({ tipo: 'ok', codigo: 'T-2' })
    expect(await leer()).toContain('Rechazada el 2026-12-22: ya está el Mapa\n\n## T-3')
    await motivoDeRechazo(alfa, 'T-2', ' ')
    expect(await leer()).toContain('Rechazada el 2026-12-22 por el usuario.')
    await motivoDeRechazo(alfa, 'T-2', 'no')
    await cambiarEstadoIdea(alfa, 'T-2', 'nueva', DIA)
    expect(await leer()).toBe(TRABAJO)
  })

  it('una que ya no está rechazada, o de antes, no lleva motivo', async () => {
    expect((await motivoDeRechazo(alfa, 'T-1', 'no')).tipo).toBe('error')
    expect((await motivoDeRechazo(alfa, 'T-3', 'no')).tipo).toBe('error')
    expect(await leer()).toBe(TRABAJO)
  })

  it('una suelta rechazada que se muda llega sin evaluar y sin su rechazo', async () => {
    const sueltas = lugarDeSueltas(raiz)
    await writeFile(
      join(raiz, 'sueltas.md'),
      '# Ideas sueltas\n\n## T-1 — Suelta\nEstado: descartado · Idea: usuario\nRechazada el 2026-12-20: no\n',
    )
    const r = await moverIdea(sueltas, 'T-1', alfa)
    expect(r.tipo).toBe('ok')
    expect(await leer()).toContain('— Suelta\nEstado: nueva')
    expect(await leer()).not.toContain('Rechazada el 2026-12-20')
  })
})

it('el control marca un rechazo que no se entiende y el que quedó en una que volvió', () => {
  const con = (estado: string, linea: string) =>
    reglaTrabajo({
      trabajo: `# Trabajo\n\n## T-1 — Algo\nEstado: ${estado} · Idea: IA\n${linea}\n`,
      frentes: [],
      documentos: [],
    } as unknown as ArchivosControl).map((a) => a.texto)
  expect(con('descartado', 'Rechazada el 2026-12-22: no va')).toEqual([])
  expect(con('descartado', 'Rechazada por el usuario.')).toEqual([])
  expect(con('descartado', 'Rechazada: no va')).toEqual([
    expect.stringContaining('el rechazo no se entiende'),
  ])
  expect(con('pendiente', 'Rechazada el 2026-12-22: no va')).toEqual([
    expect.stringContaining('ya no está descartada'),
  ])
})
