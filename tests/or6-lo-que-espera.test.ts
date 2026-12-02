// T-148 (D-215): Iridium le avisa a la IA lo que la espera al abrir un chat de proyecto y, si mientras trabajaba llegó
// algo para procesar, se lo avisa al terminar el turno. Con el motor falso (no abre Claude Code ni gasta uso).
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { CambioConversacion, Entrada } from '../src/compartido/puente'
import { Conversaciones } from '../src/main/app/conversacion'
import { leerLoQueEspera } from '../src/main/app/lo-que-espera'
import { leerPreguntasAbiertas } from '../src/main/app/proyectos'
import {
  ENCABEZADO_LLEGO,
  instruccionLoQueEspera,
  type LoQueEspera,
  leerMensajeLoQueLlego,
  llegoParaProcesar,
  loQueLlego,
  mensajeLoQueLlego,
  NADA_ESPERA,
} from '../src/main/core/sesiones'
import { ArchivoSesiones } from '../src/main/infra/sesiones'
import { crearMotorFalso, type Motor } from '../src/main/motor/motor'

let raiz: string
let alfa: string

beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-or6-'))
  alfa = join(raiz, 'Alfa')
  await mkdir(join(alfa, 'docs'), { recursive: true })
  await writeFile(
    join(alfa, 'docs', 'estado.md'),
    '# Estado\n\n## Hito actual\n1 — Exploración — en curso\n\n## Preguntas abiertas\n(ninguna)\n',
  )
})
afterEach(async () => {
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 })
})

async function hasta(condicion: () => boolean, ms = 10_000): Promise<void> {
  const fin = Date.now() + ms
  while (!condicion()) {
    if (Date.now() > fin) throw new Error('No pasó a tiempo')
    await new Promise((r) => setTimeout(r, 5))
  }
}

const espera = (e: Partial<LoQueEspera>): LoQueEspera => ({ ...NADA_ESPERA, ...e })

describe('la línea de lo que espera (D-215)', () => {
  it('no dice nada si no hay nada', () => {
    expect(instruccionLoQueEspera(NADA_ESPERA)).toBeNull()
  })

  it('nombra las respuestas y los comentarios para procesar, y las ideas y novedades solo las menciona', () => {
    const texto = instruccionLoQueEspera(
      espera({
        respuestas: ['Q-4'],
        comentarios: ['R-2', 'R-3'],
        ideas: ['T-9'],
        novedades: ['Las piezas llevan ficha'],
      }),
    )
    expect(texto).toMatch(/^Lo que te espera en este proyecto/)
    expect(texto).toContain('Hay 1 respuesta del usuario sin procesar en docs/respuestas/ (Q-4): procesala')
    expect(texto).toContain('Hay 2 comentarios de la Revisión abiertos en docs/revision/ (R-2, R-3')
    expect(texto).toContain('cerrado por la IA')
    expect(texto).toContain('Hay 1 idea nueva sin evaluar en docs/trabajo.md (T-9): no son para ahora')
    expect(texto).toContain('1 novedad que este proyecto todavía no aplicó («Las piezas llevan ficha»)')
    expect(texto).toContain('Ponerse al día')
  })

  it('con mucho volumen dice cuántas y los primeros códigos', () => {
    const ideas = Array.from({ length: 12 }, (_, i) => `T-${i + 1}`)
    expect(instruccionLoQueEspera(espera({ ideas }))).toContain(
      'Hay 12 ideas nuevas sin evaluar en docs/trabajo.md (T-1, T-2, T-3, T-4, T-5 y 7 más)',
    )
  })

  it('lo que llegó es solo lo nuevo; solo las respuestas y los comentarios piden otro turno', () => {
    const antes = espera({ respuestas: ['Q-1'], ideas: ['T-1'] })
    const ahora = espera({ respuestas: ['Q-1', 'Q-2'], ideas: ['T-1', 'T-2'] })
    expect(loQueLlego(antes, ahora)).toEqual(espera({ respuestas: ['Q-2'], ideas: ['T-2'] }))
    expect(llegoParaProcesar(espera({ ideas: ['T-2'], novedades: ['Algo'] }))).toBe(false)
    expect(llegoParaProcesar(espera({ comentarios: ['R-1'] }))).toBe(true)
    const mensaje = mensajeLoQueLlego(espera({ respuestas: ['Q-2'], comentarios: ['R-5'] }))
    expect(mensaje.startsWith(ENCABEZADO_LLEGO)).toBe(true)
    expect(leerMensajeLoQueLlego(mensaje)).toEqual(['Q-2', 'R-5'])
    expect(leerMensajeLoQueLlego('Hola')).toBeNull()
  })
})

describe('leer lo que espera de un proyecto', () => {
  it('las ideas nuevas salen de trabajo.md; sin framework no cuenta novedades', async () => {
    await writeFile(
      join(alfa, 'docs', 'trabajo.md'),
      '# Trabajo\n\n## T-1 — Una idea\nEstado: nueva · Idea: usuario · Fecha: 2026-12-01\n\n' +
        '## T-2 — Ya aprobada\nEstado: pendiente · Idea: usuario · Fecha: 2026-12-01\n',
    )
    const e = await leerLoQueEspera(alfa, {
      respuestas: async () => ['Q-3'],
      comentarios: async () => {
        throw new Error('no se puede leer')
      },
    })
    expect(e).toEqual({ respuestas: ['Q-3'], comentarios: [], ideas: ['T-1'], novedades: [] })
  })
})

describe('la conversación de un proyecto (T-148)', () => {
  function armar(estado: { actual: LoQueEspera }, alTurno?: (texto: string) => void) {
    const instrucciones: string[] = []
    const enviados: string[] = []
    const cambios: CambioConversacion[] = []
    const falso = crearMotorFalso({
      pasoMs: 5,
      alTurno: async (_carpeta, texto) => {
        enviados.push(texto)
        alTurno?.(texto)
      },
    })
    const motor: Motor = {
      ...falso,
      abrir: (o, f) => {
        instrucciones.push(o.instruccion)
        return falso.abrir(o, f)
      },
    }
    const c = new Conversaciones({
      motor,
      registro: new ArchivoSesiones(join(raiz, 'datos', 'sesiones.json')),
      preguntas: leerPreguntasAbiertas,
      alCambio: (x) => cambios.push(x),
      instruccionBase: () => 'Base.',
      loQueEspera: async () => estado.actual,
    })
    const terminada = () => cambios.at(-1)?.ficha?.estado === 'terminada'
    const llegos = () =>
      cambios
        .flatMap((x) => x.entradas)
        .filter((e): e is Extract<Entrada, { tipo: 'llego' }> => e.tipo === 'llego')
    return { c, instrucciones, enviados, terminada, llegos }
  }

  it('al abrir, la instrucción suma lo que espera; sin nada, queda la de siempre', async () => {
    const estado = { actual: espera({ respuestas: ['Q-7'] }) }
    const a = armar(estado)
    await a.c.seguir(alfa, { texto: 'Seguí' })
    await hasta(a.terminada)
    expect(a.instrucciones[0]).toMatch(/^Base\. Lo que te espera en este proyecto/)
    expect(a.instrucciones[0]).toContain('(Q-7)')

    const b = armar({ actual: NADA_ESPERA })
    await b.c.seguir(alfa, { texto: 'Seguí' })
    await hasta(b.terminada)
    expect(b.instrucciones[0]).toBe('Base.')
  })

  it('si llega una respuesta mientras trabaja, se lo avisa al terminar, una sola vez', async () => {
    const estado = { actual: NADA_ESPERA }
    const a = armar(estado, (texto) => {
      // El usuario responde Q-2 mientras la IA trabaja; en el turno del aviso llega otra, que ya no se avisa.
      if (texto === 'Seguí') estado.actual = espera({ respuestas: ['Q-2'], ideas: ['T-5'] })
      else estado.actual = espera({ respuestas: ['Q-2', 'Q-3'], ideas: ['T-5'] })
    })
    await a.c.seguir(alfa, { texto: 'Seguí' })
    await hasta(a.terminada)
    await new Promise((r) => setTimeout(r, 100))

    expect(a.enviados).toHaveLength(2)
    expect(a.enviados[1]?.startsWith(ENCABEZADO_LLEGO)).toBe(true)
    expect(a.enviados[1]).toContain('(Q-2)')
    expect(a.enviados[1]).toContain('T-5')
    expect(a.llegos().map((e) => e.codigos)).toEqual([['Q-2']])
    // Al volver a abrir la conversación, el aviso se ve como su entrada, no como un mensaje del usuario.
    const v = await a.c.abrir(alfa)
    expect(v.entradas.filter((e) => e.tipo === 'usuario')).toHaveLength(1)
    expect(v.entradas.some((e) => e.tipo === 'llego')).toBe(true)
  })

  it('una idea que llega mientras trabaja no abre otro turno', async () => {
    const estado = { actual: NADA_ESPERA }
    const a = armar(estado, () => {
      estado.actual = espera({ ideas: ['T-9'], novedades: ['Algo nuevo'] })
    })
    await a.c.seguir(alfa, { texto: 'Seguí' })
    await hasta(a.terminada)
    await new Promise((r) => setTimeout(r, 100))
    expect(a.enviados).toEqual(['Seguí'])
    expect(a.llegos()).toEqual([])
  })

  it('lo que ya se le dijo al abrir no se le vuelve a avisar', async () => {
    const estado = { actual: espera({ respuestas: ['Q-1'], comentarios: ['R-1'] }) }
    const a = armar(estado)
    await a.c.seguir(alfa, { texto: 'Seguí' })
    await hasta(a.terminada)
    await new Promise((r) => setTimeout(r, 100))
    expect(a.enviados).toEqual(['Seguí'])
  })
})
