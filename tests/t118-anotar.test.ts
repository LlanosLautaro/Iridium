// Anotar con el conector de Iridium (T-118): la IA pasa una pregunta, un trabajo o una decisión por sus partes e Iridium
// la escribe con el número de la cuenta del proyecto (el mismo de `iridium-numero`) y su formato, sin pisar lo que
// escribe otra IA, y solo si el control no tiene nada que decirle.
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { anotar, avisosNuevos, type DependenciasAnotar } from '../src/main/app/anotar'
import { leerArchivosControl } from '../src/main/app/control'
import { contextoMcp } from '../src/main/app/mcp-iridium'
import { agregarPregunta } from '../src/main/core/anotar'
import { correrControl } from '../src/main/core/control'
import { responderMensaje } from '../src/main/core/mcp-iridium'
import { darNumero } from '../src/main/infra/numeros'

const ESTADO = `# Estado del proyecto: Alfa

**Última actualización:** 2026-12-01

## Hito actual
10 — Operación — en curso

## Módulos
| Frente | Tipo | Paso | Estado |
|---|---|---|---|
| Galería | sección | 7 | en curso |

## En qué estamos ahora
Algo.

## Preguntas abiertas
(ninguna)

## Próximo paso
Seguir.
`

const MODULO = `# Estado del módulo: Galería

**Última actualización:** 2026-12-01

## Ruta
- [ ] Ver las fotos (chico, sola)

## Próximo paso
Ver las fotos.
`

const DECISIONES = `# Registro de decisiones

## Índice
| ID | Fecha | Ámbito | Hito/paso | Decisión | Estado |
|---|---|---|---|---|---|
| D-001 | 2026-11-01 | general | 0 | Empezar | vigente |

---

## D-001 — Empezar

- **Fecha:** 2026-11-01
- **Ámbito:** general
- **Hito o paso:** 0
- **Estado:** vigente

**Decisión:** empezar.
`

let carpeta = ''
let numeros = ''
let copia: string | null = null

const deps = (): DependenciasAnotar => ({
  numerar: (tipo) => darNumero(numeros, carpeta, tipo),
  frenteDeCopia: async () => copia,
  hoy: () => new Date(2026, 11, 6),
})
const leer = (ruta: string) => readFile(join(carpeta, ...ruta.split('/')), 'utf8')

/** Lo que el control marca en las preguntas, el trabajo y las decisiones del proyecto. */
async function avisosDeFormato() {
  return correrControl(await leerArchivosControl(carpeta)).filter((a) =>
    ['preguntas', 'trabajo', 'decisiones'].includes(a.regla),
  )
}

beforeEach(async () => {
  const base = await mkdtemp(join(tmpdir(), 'iridium-anotar-'))
  carpeta = join(base, 'Alfa')
  numeros = join(base, 'numeros')
  copia = null
  await mkdir(join(carpeta, 'docs', 'modulos', 'galeria'), { recursive: true })
  await writeFile(join(carpeta, 'docs', 'README.md'), '# Docs\n\n**Framework:** 2026-12-01\n')
  await writeFile(join(carpeta, 'docs', 'estado.md'), ESTADO)
  await writeFile(join(carpeta, 'docs', 'modulos', 'galeria', 'estado.md'), MODULO)
  await writeFile(
    join(carpeta, 'docs', 'trabajo.md'),
    '# Trabajo\n\n## T-4 — Algo de antes\nEstado: hecho · Fecha: 2026-11-01\n',
  )
  await writeFile(join(carpeta, 'docs', 'decisiones.md'), DECISIONES)
})

afterEach(async () => {
  await rm(join(carpeta, '..'), { recursive: true, force: true })
})

describe('anotar una pregunta', () => {
  it('una decisión va a Preguntas abiertas con su número, sus opciones y la recomendada; sin el «(ninguna)»', async () => {
    const r = await anotar(
      carpeta,
      'pregunta',
      {
        titulo: '¿La galería es una lista o una grilla?',
        tipo: 'decision',
        frena: true,
        frente: 'galeria',
        decide: 'cómo se ve la galería.\nFrena la UX.',
        contexto: 'La lista entra más;\nla grilla se ve mejor. Detalle: `04-ux.md` › Pantalla principal.',
        opciones: [
          { texto: 'Lista', recomendada: 'entra más', cambia: 'sigo con la UX; entran 20' },
          { texto: 'B) Grilla · con fotos — las fotos se ven mejor' },
        ],
      },
      deps(),
    )
    expect(r).toEqual({ ok: true, texto: expect.stringMatching(/^Anotada Q-1 en `docs\/estado\.md`/) })
    const estado = await leer('docs/estado.md')
    expect(estado).toContain(
      [
        '## Preguntas abiertas',
        '- **Q-1 — ¿La galería es una lista o una grilla?**',
        '  Tipo: decisión · frena · Frente: Galería',
        '  Decide: cómo se ve la galería. Frena la UX.',
        '  Contexto: La lista entra más; la grilla se ve mejor. Detalle: `04-ux.md` › Pantalla principal.',
        '  Muestra: nada',
        '  Opciones:',
        '  A) Lista (recomendada: entra más) — sigo con la UX; entran 20',
        '  B) Grilla, con fotos — las fotos se ven mejor',
        '',
        '## Próximo paso',
      ].join('\n'),
    )
    expect(estado).not.toContain('(ninguna)')
    expect(await avisosDeFormato()).toEqual([])
  })

  it('con un script que no se reconoce no se escribe, y dice cómo citarlo (T-400)', async () => {
    await writeFile(join(carpeta, 'docs', 'scripts.md'), '# Scripts\n\n## Abrir\n**Ejecutar:** `x`\n')
    const r = await anotar(
      carpeta,
      'pregunta',
      { titulo: 'Prueba', tipo: 'prueba', contexto: 'Con Scripts › Mirar.', casillas: ['Anda'] },
      deps(),
    )
    expect(r.texto).toContain('nombra el script «Mirar» y no sale su botón')
    expect(r.texto).toContain('`scripts.md` › Abrir')
    expect(await leer('docs/estado.md')).toBe(ESTADO)
  })

  it('una prueba con sus casillas va después de la anterior; el número sigue al más alto escrito', async () => {
    await writeFile(join(carpeta, 'docs', 'scripts.md'), '# Scripts\n\n## Abrir\n**Ejecutar:** `x`\n')
    await writeFile(
      join(carpeta, 'docs', 'estado.md'),
      ESTADO.replace('(ninguna)', '- **Q-7 — Prueba algo**\n  Tipo: prueba\n  Contexto: x.\n  - [ ] Anda'),
    )
    const r = await anotar(
      carpeta,
      'pregunta',
      {
        titulo: 'Prueba la galería',
        tipo: 'prueba',
        contexto: 'Con una carpeta con fotos.',
        muestra: [{ que: '`scripts.md` › Abrir' }],
        casillas: ['Se ven las fotos', '[ ] Se abre una'],
      },
      deps(),
    )
    expect(r.texto).toMatch(/Q-8/)
    expect(await leer('docs/estado.md')).toContain(
      '  - [ ] Anda\n- **Q-8 — Prueba la galería**\n  Tipo: prueba\n  Contexto: Con una carpeta con fotos.\n  Muestra: `scripts.md` › Abrir\n  - [ ] Se ven las fotos\n  - [ ] Se abre una\n\n## Próximo paso',
    )
    expect(await avisosDeFormato()).toEqual([])
  })

  it('lo que el formato no admite vuelve como error, sin escribir ni gastar número', async () => {
    const casos: [Record<string, unknown>, RegExp][] = [
      [{ tipo: 'consulta', contexto: 'x' }, /Falta el título/],
      [{ titulo: 'a', tipo: 'pregunton', contexto: 'x' }, /«tipo» es uno de/],
      [{ titulo: 'a', tipo: 'consulta' }, /Falta el contexto/],
      [
        { titulo: 'a', tipo: 'decisión', contexto: 'x', opciones: [{ texto: 'A' }, { texto: 'B' }] },
        /una sola opción recomendada/,
      ],
      [
        { titulo: 'a', tipo: 'decisión', contexto: 'x', opciones: [{ texto: 'A', recomendada: 'sí' }] },
        /al menos dos/,
      ],
      [
        {
          titulo: 'a',
          tipo: 'decisión',
          contexto: 'x',
          opciones: [
            { texto: 'A', recomendada: 'sí', cambia: 'c' },
            { texto: 'B', cambia: 'd' },
          ],
        },
        /lleva «decide»/,
      ],
      [
        {
          titulo: 'a',
          tipo: 'decisión',
          decide: 'd',
          contexto: 'x',
          opciones: [{ texto: 'A', recomendada: 'sí', cambia: 'c' }, { texto: 'B' }],
        },
        /cada opción lleva «cambia».*falta en B/,
      ],
      [
        {
          titulo: '¿Va así la definición?',
          tipo: 'decisión',
          decide: 'd',
          contexto: 'x',
          opciones: [
            { texto: 'A', recomendada: 'sí', cambia: 'c' },
            { texto: 'B', cambia: 'd' },
          ],
        },
        /nombra lo que se elige/,
      ],
      [
        {
          titulo: 'a',
          tipo: 'decisión',
          decide: 'd',
          contexto: 'x',
          opciones: [
            { texto: 'A', recomendada: 'sí', cambia: 'c' },
            { texto: 'Otra (cuéntalo en Otro)', cambia: 'd' },
          ],
        },
        /no es una opción/,
      ],
      [{ titulo: 'a', tipo: 'consulta', decide: 'd', contexto: 'x' }, /«decide» va en una decisión/],
      [{ titulo: 'a', tipo: 'prueba', contexto: 'x', opciones: [{ texto: 'A' }] }, /solo con «casillas»/],
      [{ titulo: 'a', tipo: 'tarea', contexto: 'x' }, /lleva «casillas»/],
      [{ titulo: 'a', tipo: 'consulta', contexto: 'x', casillas: ['b'] }, /solo en una prueba o una tarea/],
      [{ titulo: 'a', tipo: 'consulta', contexto: 'x', pasos: ['b'] }, /«pasos» van solo en una prueba/],
      [
        { titulo: 'a', tipo: 'consulta', contexto: 'x', frente: 'Cocina' },
        /el frente «Cocina» no existe.*Galería/,
      ],
    ]
    for (const [args, error] of casos) {
      const r = await anotar(carpeta, 'pregunta', args, deps())
      expect(r.ok).toBe(false)
      expect(r.texto).toMatch(error)
    }
    expect(await leer('docs/estado.md')).toBe(ESTADO)
    // Ninguno gastó número: el primero que se anota es Q-1.
    const ok = await anotar(carpeta, 'pregunta', { titulo: 'a', tipo: 'consulta', contexto: 'x' }, deps())
    expect(ok.texto).toMatch(/Q-1 /)
  })

  it('en una copia en paralelo va al estado.md de su frente, con su Frente:, y el general no se toca', async () => {
    copia = 'galeria'
    const r = await anotar(
      carpeta,
      'pregunta',
      { titulo: 'Prueba la galería', tipo: 'prueba', contexto: 'x.', casillas: ['Anda'] },
      deps(),
    )
    expect(r.texto).toMatch(/docs\/modulos\/galeria\/estado\.md/)
    expect(await leer('docs/estado.md')).toBe(ESTADO)
    expect(await leer('docs/modulos/galeria/estado.md')).toContain(
      '- [ ] Ver las fotos (chico, sola)\n\n## Preguntas abiertas\n- **Q-1 — Prueba la galería**\n  Tipo: prueba · Frente: Galería\n  Contexto: x.\n  Muestra: nada\n  - [ ] Anda\n\n## Próximo paso',
    )
    expect(await avisosDeFormato()).toEqual([])
  })

  it('un proyecto sin el framework no tiene dónde anotar', async () => {
    await writeFile(join(carpeta, 'docs', 'README.md'), '# Docs\n')
    const r = await anotar(carpeta, 'trabajo', { titulo: 'Algo' }, deps())
    expect(r).toEqual({ ok: false, texto: expect.stringMatching(/no sigue el framework/) })
  })
})

describe('anotar un trabajo', () => {
  it('un pendiente del Núcleo con su tamaño; una idea con Idea: IA; uno de un frente con el nombre del frente', async () => {
    const a = await anotar(
      carpeta,
      'trabajo',
      {
        titulo: 'Ordenar la lista',
        texto: 'Por fecha.\n# no es un título',
        origen: 'Q-3',
        tamano: 'chico',
        sola: true,
      },
      deps(),
    )
    const b = await anotar(carpeta, 'trabajo', { titulo: 'Un modo oscuro', estado: 'nueva' }, deps())
    const c = await anotar(carpeta, 'trabajo', { titulo: 'Fotos más grandes', frente: 'GALERÍA' }, deps())
    // Le recuerda guardarlo en git: suelto, frena a los demás frentes (E-185).
    const DICHO =
      /^Anotado T-\d+ en `docs\/trabajo\.md`\. Si el proyecto usa git, guarda `docs\/trabajo\.md` en un commit/
    expect([a.texto, b.texto].every((t) => DICHO.test(t))).toBe(true)
    expect(c.texto).toMatch(
      /T-7.*Es del frente Galería: súmalo a la `## Ruta` de `docs\/modulos\/galeria\/estado\.md`/,
    )
    expect(await leer('docs/trabajo.md')).toBe(
      [
        '# Trabajo',
        '',
        '## T-4 — Algo de antes',
        'Estado: hecho · Fecha: 2026-11-01',
        '',
        '## T-5 — Ordenar la lista',
        'Estado: pendiente · Fecha: 2026-12-06 · Origen: Q-3 · Tamaño: chico, sola',
        'Por fecha.',
        '\\# no es un título',
        '',
        '## T-6 — Un modo oscuro',
        'Estado: nueva · Idea: IA · Fecha: 2026-12-06',
        '',
        '## T-7 — Fotos más grandes',
        'Estado: pendiente · Frente: Galería · Fecha: 2026-12-06',
        '',
      ].join('\n'),
    )
    const avisos = await avisosDeFormato()
    expect(avisos).toEqual([])
  })

  it('el tamaño de un trabajo de un frente va en su ruta: se dice antes de escribir', async () => {
    const r = await anotar(carpeta, 'trabajo', { titulo: 'X', frente: 'Galería', tamano: 'chico' }, deps())
    expect(r.texto).toMatch(/sin «tamano» ni «sola»/)
    expect((await anotar(carpeta, 'trabajo', { titulo: 'X', sola: true }, deps())).texto).toMatch(
      /«sola» va siempre con su «tamano»/,
    )
    expect((await anotar(carpeta, 'trabajo', { titulo: 'X', estado: 'hecho' }, deps())).texto).toMatch(
      /«estado» es uno de/,
    )
  })

  it('respeta los fines de línea del archivo (CRLF)', async () => {
    await writeFile(join(carpeta, 'docs', 'trabajo.md'), '# Trabajo\r\n\r\n## T-1 — A\r\nEstado: hecho\r\n')
    await anotar(carpeta, 'trabajo', { titulo: 'B', texto: 'uno\ndos' }, deps())
    expect(await leer('docs/trabajo.md')).toBe(
      '# Trabajo\r\n\r\n## T-1 — A\r\nEstado: hecho\r\n\r\n## T-2 — B\r\nEstado: pendiente · Fecha: 2026-12-06\r\nuno\r\ndos\r\n',
    )
  })
})

describe('anotar una decisión', () => {
  it('va al final con la forma de la plantilla y su fila en el índice', async () => {
    const r = await anotar(
      carpeta,
      'decision',
      {
        titulo: 'La galería | en grilla',
        hito: '4',
        ambito: 'Galería',
        contexto: 'Q-1 (lista o grilla).',
        opciones: ['Lista — entra más', 'Grilla — se ve mejor'],
        decision: 'Grilla.',
        motivo: 'Las fotos.',
        consecuencias: 'Entran menos.\nHay que paginar.',
      },
      deps(),
    )
    expect(r.texto).toMatch(/^Anotada D-2 al final de `docs\/decisiones\.md`/)
    const texto = await leer('docs/decisiones.md')
    expect(texto).toContain(
      '| D-001 | 2026-11-01 | general | 0 | Empezar | vigente |\n| D-2 | 2026-12-06 | Galería | 4 | La galería / en grilla | vigente |\n\n---',
    )
    expect(
      texto.endsWith(
        [
          '**Decisión:** empezar.',
          '',
          '## D-2 — La galería | en grilla',
          '',
          '- **Fecha:** 2026-12-06',
          '- **Ámbito:** Galería',
          '- **Hito o paso:** 4',
          '- **Estado:** vigente',
          '',
          '**Contexto:** Q-1 (lista o grilla).',
          '',
          '**Opciones consideradas:**',
          '1. Lista — entra más',
          '2. Grilla — se ve mejor',
          '',
          '**Decisión:** Grilla.',
          '',
          '**Motivo:** Las fotos.',
          '',
          '**Consecuencias:** Entran menos.',
          'Hay que paginar.',
          '',
        ].join('\n'),
      ),
    ).toBe(true)
    expect(await avisosDeFormato()).toEqual([])
  })

  it('le falta lo obligatorio: se dice qué', async () => {
    const r = await anotar(carpeta, 'decision', { titulo: 'X', contexto: 'c' }, deps())
    expect(r.texto).toMatch(/Falta: decision, consecuencias/)
    expect(
      (
        await anotar(
          carpeta,
          'decision',
          { titulo: 'X', contexto: 'c', decision: 'd', consecuencias: 'e' },
          deps(),
        )
      ).texto,
    ).toMatch(/Falta «hito»/)
  })
})

describe('sin pisar a otra IA', () => {
  it('muchas anotaciones a la vez: cada una con su número y ninguna se pierde', async () => {
    const pedidos = Array.from({ length: 8 }, (_, i) =>
      anotar(
        carpeta,
        i % 2 ? 'trabajo' : 'decision',
        i % 2
          ? { titulo: `Trabajo ${i}` }
          : { titulo: `Decisión ${i}`, hito: '10', contexto: 'c', decision: 'd', consecuencias: 'e' },
        deps(),
      ),
    )
    const rs = await Promise.all(pedidos)
    expect(rs.every((r) => r.ok)).toBe(true)
    const trabajo = await leer('docs/trabajo.md')
    const decisiones = await leer('docs/decisiones.md')
    expect([...trabajo.matchAll(/^## (T-\d+)/gm)].map((m) => m[1]).sort()).toEqual([
      'T-4',
      'T-5',
      'T-6',
      'T-7',
      'T-8',
    ])
    expect([...decisiones.matchAll(/^## (D-\d+)/gm)].map((m) => m[1]).sort()).toEqual([
      'D-001',
      'D-2',
      'D-3',
      'D-4',
      'D-5',
    ])
    expect(await avisosDeFormato()).toEqual([])
  })

  it('lo que otra IA escribió en el medio queda, y el número no repite el suyo', async () => {
    // La otra IA anota a mano T-5 (sin pedir el número) justo antes: Iridium da el que sigue y suma debajo.
    await writeFile(
      join(carpeta, 'docs', 'trabajo.md'),
      `${await leer('docs/trabajo.md')}\n## T-5 — De la otra IA\nEstado: pendiente · Fecha: 2026-12-06\n`,
    )
    const r = await anotar(carpeta, 'trabajo', { titulo: 'Mío' }, deps())
    expect(r.texto).toMatch(/T-6/)
    expect(await leer('docs/trabajo.md')).toMatch(/## T-5 — De la otra IA[\s\S]*## T-6 — Mío/)
  })
})

describe('el control antes de escribir', () => {
  it('lo nuevo que el control marcaría se dice; lo que ya estaba mal no cuenta', async () => {
    const a = await leerArchivosControl(carpeta)
    const antes = await leer('docs/estado.md')
    const mala = agregarPregunta(antes, ['- **Q-9 — Algo**', '  Tipo: pregunton', '  Contexto: x'])
    expect(avisosNuevos(a, 'docs/estado.md', antes, mala, 'pregunta', 'Q-9').map((x) => x.texto)).toEqual([
      expect.stringMatching(/^Q-9: «pregunton» no es un tipo/),
    ])
    const buena = agregarPregunta(mala, ['- **Q-10 — Otra**', '  Tipo: consulta', '  Contexto: x'])
    expect(avisosNuevos(a, 'docs/estado.md', mala, buena, 'pregunta', 'Q-10')).toEqual([])
  })
})

describe('por el conector', () => {
  it('anotar_trabajo llega al proyecto de la conversación y vuelve el T-n; un error, como error', async () => {
    const c = contextoMcp(carpeta, {
      version: '1',
      biblioteca: async () => 'no-hay',
      numerar: (ruta, tipo) => darNumero(numeros, ruta, tipo),
      frenteDeCopia: async () => null,
    })
    const llamar = async (name: string, args: Record<string, unknown>) =>
      (
        (await responderMensaje(
          { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } },
          c,
        )) as { result: { content: { text: string }[]; isError?: boolean } }
      ).result
    const ok = await llamar('anotar_trabajo', { titulo: 'Por el conector' })
    expect(ok.isError).toBeUndefined()
    expect(ok.content[0]?.text).toMatch(/Anotado T-5/)
    expect(await leer('docs/trabajo.md')).toContain('## T-5 — Por el conector')
    const mal = await llamar('anotar_pregunta', { titulo: 'x', tipo: 'decisión', contexto: 'y' })
    expect(mal.isError).toBe(true)
    expect(mal.content[0]?.text).toMatch(/al menos dos/)
  })
})
