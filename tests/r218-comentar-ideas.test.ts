// Comentar una idea sin abrir una conversación (R-218): cómo se guarda y se lee, cómo se entera la IA (al empezar y en
// la revisión del avance solo) y el control de una respuesta mal escrita.
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  comentariosDe,
  comentariosSinResponder,
  lineaDeComentario,
  sinRecomendacion,
} from '../src/compartido/ideas'
import { comentarIdea, ideasDeProyecto } from '../src/main/app/ideas'
import { leerLoQueEspera } from '../src/main/app/lo-que-espera'
import {
  clavesDeRevision,
  hayQueRevisar,
  type RevisionSola,
  sinRevisar,
  textoDe,
} from '../src/main/core/avance'
import type { ArchivosControl } from '../src/main/core/control/tipos'
import { reglaTrabajo } from '../src/main/core/control/trabajo'
import { cambiarEstado } from '../src/main/core/ideas'
import { instruccionLoQueEspera } from '../src/main/core/sesiones'

const TRABAJO = `# Trabajo

## T-1 — Un sonido al terminar
Estado: nueva · Idea: IA · Fecha: 2026-11-07
Que suene.

## T-2 — Dictado
Estado: pendiente · Idea: usuario · Fecha: 2026-11-05
`
const DIA = new Date(2026, 11, 22, 10)

describe('leer los comentarios', () => {
  const texto = 'Que suene.\nComentario el 2026-12-22: ¿y de noche?\nRespuesta el 2026-12-23: de noche, no.'
  it('en orden, con quién; los que siguen a la última respuesta esperan', () => {
    expect(comentariosDe(texto).map((c) => [c.de, c.texto])).toEqual([
      ['usuario', '¿y de noche?'],
      ['IA', 'de noche, no.'],
    ])
    expect(comentariosSinResponder(texto)).toBe(0)
    expect(comentariosSinResponder(`${texto}\nComentario el 2026-12-24: bien`)).toBe(1)
    expect(comentariosSinResponder('Que suene.')).toBe(0)
    expect(sinRecomendacion(texto)).toBe('Que suene.')
  })
  it('se guarda en un renglón; vacío, nada', () => {
    expect(lineaDeComentario('uno\n## T-9 — otro\n', '2026-12-22')).toBe(
      'Comentario el 2026-12-22: uno ## T-9 — otro',
    )
    expect(lineaDeComentario(' \n ', '2026-12-22')).toBeNull()
  })
})

describe('en el disco', () => {
  let alfa: string
  beforeEach(async () => {
    alfa = await mkdtemp(join(tmpdir(), 'iridium-r218-'))
    await mkdir(join(alfa, 'docs'))
    await writeFile(join(alfa, 'docs/README.md'), '# Docs\n\n**Framework:** 2026-11-16\n')
    await writeFile(join(alfa, 'docs/trabajo.md'), TRABAJO)
  })
  afterEach(() => rm(alfa, { recursive: true, force: true }))

  it('queda en su idea, también en una de la IA, y la IA se entera; en una copia, no', async () => {
    expect(await comentarIdea(alfa, 'T-1', 'Solo de día', DIA)).toEqual({ tipo: 'ok', codigo: 'T-1' })
    expect(await comentarIdea(alfa, 'T-2', 'Con Whisper', DIA)).toEqual({ tipo: 'ok', codigo: 'T-2' })
    const escrito = await readFile(join(alfa, 'docs/trabajo.md'), 'utf8')
    expect(escrito).toContain('Que suene.\nComentario el 2026-12-22: Solo de día\n\n## T-2')
    const r = await ideasDeProyecto(alfa)
    expect(r.tipo === 'ok' && r.ideas.map((i) => comentariosSinResponder(i.texto))).toEqual([1, 1])
    const d = { respuestas: async () => [], comentarios: async () => [] }
    const e = await leerLoQueEspera(alfa, d)
    expect(e.ideasComentadas).toEqual(['T-1', 'T-2'])
    expect(instruccionLoQueEspera(e)).toContain('comentó 2 ideas en docs/trabajo.md (T-1, T-2)')
    expect((await leerLoQueEspera(alfa, { ...d, enCopia: true })).ideasComentadas).toBeUndefined()
  })
  it('vacío o sobre una idea que ya no está, no escribe', async () => {
    expect((await comentarIdea(alfa, 'T-1', '  ', DIA)).tipo).toBe('error')
    expect((await comentarIdea(alfa, 'T-9', 'Hola', DIA)).tipo).toBe('error')
    expect(await readFile(join(alfa, 'docs/trabajo.md'), 'utf8')).toBe(TRABAJO)
  })
})

it('una rechazada y comentada vuelve a sin evaluar sin el motivo de Iridium y con el comentario', () => {
  const rechazada =
    '## T-1 — Algo\nEstado: descartado · Idea: usuario\nRechazada por el usuario.\nComentario el 2026-12-22: por ahora no\n'
  const nuevo = cambiarEstado(rechazada, 'T-1', 'nueva')
  expect(nuevo).not.toContain('Rechazada por el usuario.')
  expect(nuevo).toContain('Comentario el 2026-12-22: por ahora no')
})

it('la revisión del avance solo los responde una vez, y otra vez si llega uno nuevo', () => {
  const r: RevisionSola = {
    ruta: 'C:\\P\\Alfa',
    nombre: 'Alfa',
    ideas: [],
    comentadas: [{ codigo: 'T-7', cuantos: 1 }],
    pasos: [],
    nucleo: [],
    sinPasos: [],
    sinLugar: [],
  }
  expect(hayQueRevisar(r)).toBe(true)
  expect(textoDe({ tipo: 'revision', revision: r })).toContain('comentario del usuario sin responder: T-7')
  const vistas = new Set(clavesDeRevision(r))
  expect(hayQueRevisar(sinRevisar(r, vistas))).toBe(false)
  expect(hayQueRevisar(sinRevisar({ ...r, comentadas: [{ codigo: 'T-7', cuantos: 3 }] }, vistas))).toBe(true)
})

it('el control marca una respuesta que no se entiende', () => {
  const con = (linea: string) =>
    reglaTrabajo({
      trabajo: `# Trabajo\n\n## T-1 — Algo\nEstado: nueva · Idea: IA\nComentario el 2026-12-22: ¿y esto?\n${linea}\n`,
      frentes: [],
      documentos: [],
    } as unknown as ArchivosControl).map((a) => a.texto)
  expect(con('Respuesta el 2026-12-23: va.')).toEqual([])
  expect(con('Respuesta: va.')).toEqual([
    expect.stringContaining('la respuesta al comentario no se entiende'),
  ])
})
