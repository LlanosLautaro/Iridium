// T-161 (frente Preguntas, R-119): una pregunta para aprobar muestra lo que se aprueba. Lo que cita `Decide:` (un
// documento o una sección) va entero en la tarjeta, en su forma: el texto, sus tablas y su diagrama. Lo que el usuario
// ya eligió (una D-n), una pregunta, un trabajo o un comentario no se despliegan (D-325). En el celular va en texto.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { PendienteVista } from '../src/compartido/puente'
import { seDecideCelular, TOPE_SE_DECIDE_CELULAR } from '../src/main/app/celular'
import { Pendientes } from '../src/main/app/pendientes'
import { loQueSeDecide, recortarParaVer, TOPE_LINEAS_DECIDE } from '../src/main/core/citado'
import { ArchivoBorradores } from '../src/main/infra/borradores'

describe('qué cita de Decide es lo que se decide (core/citado)', () => {
  it('la primera sección o documento; una D-n, Q-n, T-n o R-n no; lo que falta, tampoco', () => {
    const d = { tipo: 'seccion' as const, codigo: 'D-4' }
    const q = { tipo: 'seccion' as const, codigo: 'Q-2' }
    const w = { tipo: 'seccion' as const, codigo: 'W-3' }
    const seccion = { tipo: 'seccion' as const }
    const documento = { tipo: 'documento' as const }
    const falta = { tipo: 'falta' as const }
    expect(loQueSeDecide([d, q, seccion, documento])).toBe(seccion)
    expect(loQueSeDecide([d, documento])).toBe(documento)
    expect(loQueSeDecide([falta, w])).toBe(w)
    expect(loQueSeDecide([d, q, falta])).toBeNull()
    expect(loQueSeDecide([])).toBeNull()
  })

  it('recorta en el tope y cierra el bloque de código que quedó abierto', () => {
    const corto = recortarParaVer('Uno\nDos\n\n')
    expect(corto).toEqual({ markdown: 'Uno\nDos', cortado: false })
    const largo = ['Antes', '```mermaid', 'flowchart LR', '  A --> B', '  B --> C', '```', 'Después'].join(
      '\n',
    )
    expect(recortarParaVer(largo, 4)).toEqual({
      markdown: ['Antes', '```mermaid', 'flowchart LR', '  A --> B', '```'].join('\n'),
      cortado: true,
    })
    expect(recortarParaVer(largo, 6).markdown.endsWith('```')).toBe(true)
    expect(recortarParaVer(largo, 6).markdown.split('```').length).toBe(3)
  })
})

let carpeta: string
let datos: string

async function escribir(ruta: string, texto: string) {
  await mkdir(join(carpeta, ruta, '..'), { recursive: true })
  await writeFile(join(carpeta, ruta), texto)
}

const ESTADO = `# Estado

## Preguntas abiertas
- **Q-1 — ¿La definición de Alfa entra con importar tarjetas?**
  Tipo: decisión · frena
  Decide: si va la definición de Alfa como está en \`modulos/alfa/definicion.md\` › Alcance, con importar tarjetas. Lo demás ya lo elegiste (D-1).
  Contexto: la propuesta está en \`modulos/alfa/propuesta.md\`; el recorrido en \`modulos/alfa/definicion.md\` › Recorrido.
  Opciones:
  A) Va así (recomendada: está completa) — sigo con la investigación
  B) Sin importar — la saco del alcance
- **Q-2 — ¿Aprobás la propuesta entera?**
  Tipo: decisión
  Decide: si va la propuesta (\`modulos/alfa/propuesta.md\`).
  Opciones:
  A) Va — abro el frente
  B) No va — lo cierro
- **Q-3 — ¿Seguimos con lo que elegiste?**
  Tipo: decisión
  Decide: si sigue lo de D-1, que ya elegiste.
  Contexto: \`modulos/alfa/definicion.md\` › Alcance.
  Opciones:
  A) Sí — sigo
  B) No — lo cambio
- **Q-4 — ¿Va el largo?**
  Tipo: decisión
  Decide: si va \`largo.md\`.
  Opciones:
  A) Sí — sigo
  B) No — lo corto

## Próximo paso
Seguir.
`

const DEFINICION = `# Definición de Alfa

## Alcance
Alfa guarda tarjetas.

| Función | Prioridad |
|---|---|
| Importar tarjetas | Must |
| Exportar | Should |

\`\`\`mermaid
flowchart LR
  A --> B
\`\`\`

## Recorrido
\`\`\`
┌──────┐
│ Hola │
└──────┘
\`\`\`
`

beforeEach(async () => {
  carpeta = await mkdtemp(join(tmpdir(), 'iridium-se-decide-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-se-decide-datos-'))
  await escribir('docs/estado.md', ESTADO)
  await escribir('docs/decisiones.md', '# Decisiones\n\n## D-1 — Algo\nTexto de la decisión.\n')
  await escribir('docs/modulos/alfa/definicion.md', DEFINICION)
  await escribir(
    'docs/modulos/alfa/propuesta.md',
    '# Propuesta de Alfa\n\nUna app para tarjetas.\n\n## Por qué\nPorque sí.\n',
  )
  await escribir(
    'docs/largo.md',
    `# Largo\n\n${Array.from({ length: TOPE_LINEAS_DECIDE + 50 }, (_, i) => `Línea ${i + 1}. Con algo más de texto para que pese en el celular.`).join('\n\n')}\n`,
  )
})

afterEach(async () => {
  await rm(carpeta, { recursive: true, force: true })
  await rm(datos, { recursive: true, force: true })
})

async function leer(): Promise<Map<string, PendienteVista>> {
  const p = new Pendientes(new ArchivoBorradores(join(datos, 'borradores.json')), () => 1000)
  const r = await p.proyecto(carpeta)
  if (r.tipo !== 'ok') throw new Error(r.mensaje)
  return new Map(r.pendientes.map((q) => [q.codigo, q]))
}

describe('lo que se decide en la tarjeta (Pendientes)', () => {
  it('la sección que cita Decide, entera y en su forma: el texto, la tabla y el diagrama', async () => {
    const s = (await leer()).get('Q-1')?.seDecide
    expect(s).toMatchObject({
      etiqueta: 'modulos/alfa/definicion.md › Alcance',
      titulo: 'Alcance',
      ruta: 'docs/modulos/alfa/definicion.md',
      ancla: 'alcance',
      cortado: false,
    })
    expect(s?.html).toContain('Alfa guarda tarjetas.')
    expect(s?.html).toContain('<table')
    expect(s?.html).toContain('Importar tarjetas')
    expect(s?.html).toContain('language-mermaid')
    // Lo que no es de esa sección no entra.
    expect(s?.html).not.toContain('│ Hola │')
  })

  it('su diagrama no se repite abajo; el dibujo de otra sección citada, sí', async () => {
    const q = (await leer()).get('Q-1')
    expect(q?.citado.dibujos.map((d) => d.etiqueta)).toEqual(['modulos/alfa/definicion.md › Recorrido'])
    // Lo citado en una línea sigue igual: la D-n y las dos secciones.
    expect(q?.citas.map((c) => c.etiqueta)).toEqual([
      'modulos/alfa/definicion.md › Alcance',
      'D-1',
      'modulos/alfa/propuesta.md',
      'modulos/alfa/definicion.md › Recorrido',
    ])
  })

  it('un documento entero, con su título arriba y no adentro', async () => {
    const s = (await leer()).get('Q-2')?.seDecide
    expect(s).toMatchObject({
      etiqueta: 'modulos/alfa/propuesta.md',
      titulo: 'Propuesta de Alfa',
      ruta: 'docs/modulos/alfa/propuesta.md',
      ancla: null,
    })
    expect(s?.html).toContain('Una app para tarjetas.')
    expect(s?.html).toContain('Porque sí.')
    expect(s?.html).not.toContain('Propuesta de Alfa')
  })

  it('una D-n en Decide no se despliega, y lo del contexto tampoco: nada', async () => {
    expect((await leer()).get('Q-3')?.seDecide).toBeNull()
  })

  it('lo largo, hasta el tope, y dice que sigue en Docs', async () => {
    const s = (await leer()).get('Q-4')?.seDecide
    expect(s?.cortado).toBe(true)
    expect(s?.html).toContain('Línea 1.')
    expect(s?.html).not.toContain(`Línea ${TOPE_LINEAS_DECIDE + 50}. `)
  })
})

describe('lo que se decide en el celular', () => {
  it('en texto: las filas de la tabla en renglones y el diagrama como «se ve en la PC»', async () => {
    const q = (await leer()).get('Q-1')
    if (!q) throw new Error('falta Q-1')
    const s = seDecideCelular(q)
    expect(s?.titulo).toBe('Alcance')
    expect(s?.etiqueta).toBe('modulos/alfa/definicion.md › Alcance')
    expect(s?.texto).toContain('Alfa guarda tarjetas.')
    expect(s?.texto).toContain('Importar tarjetas · Must')
    expect(s?.texto).toContain('(Un diagrama: se ve en la PC.)')
    expect(s?.texto).not.toContain('flowchart')
    expect(s?.cortado).toBe(false)
  })

  it('sin lo que se decide, nada; lo largo, cortado en una palabra', async () => {
    const ps = await leer()
    const q3 = ps.get('Q-3')
    const q4 = ps.get('Q-4')
    if (!q3 || !q4) throw new Error('faltan')
    expect(seDecideCelular(q3)).toBeNull()
    const s = seDecideCelular(q4)
    expect(s?.cortado).toBe(true)
    expect(s?.texto.length).toBeLessThanOrEqual(TOPE_SE_DECIDE_CELULAR + 1)
    expect(s?.texto.endsWith('…')).toBe(true)
  })
})
