// T-400: el control avisa del script nombrado que no se reconoce y de la sección citada que no está en su documento.
import { describe, expect, it } from 'vitest'
import { correrControl } from '../src/main/core/control'

const DOCUMENTOS = [
  {
    ruta: 'docs/scripts.md',
    texto: '# Scripts\n\n## Jugar el borrador\n**Ejecutar:** `x`\n\n## Notas\nNada que correr.\n',
  },
  {
    ruta: 'docs/plan.md',
    texto: '# Plan\n\n## Etapa 3. Aguantar la noche\n\n## Casos\n| F | Qué |\n|---|---|\n| F-12 | Entrar |\n',
  },
]

function avisos(contexto: string, documentos = DOCUMENTOS): string[] {
  const texto = `## Preguntas abiertas\n- **Q-3 — Mira la noche**\n  Tipo: prueba\n  Contexto: ${contexto}\n  - [ ] Se ve\n`
  return correrControl({
    estados: [{ ruta: 'docs/modulos/alfa/estado.md', texto }],
    trabajo: null,
    respuestas: new Map(),
    documentos,
    frentes: [{ carpeta: 'alfa', nombre: 'Alfa' }],
  })
    .filter((a) => a.regla === 'preguntas')
    .map((a) => a.texto)
}

describe('lo que nombra una pregunta y no se encuentra (T-400)', () => {
  it.each([
    'con `scripts.md` › Jugar el borrador.',
    'con «Jugar el borrador» (`scripts.md`).',
    'en Scripts › Jugar el borrador (`docs/scripts.md`).',
    'en Scripts › «Jugar el borrador».',
    'con `scripts.md` › Jugar el borrador. Lo de antes, en `scripts.md` › Notas.',
    'ver `plan.md` › Etapa 3 y `plan.md` › Etapa 3. Aguantar la noche.',
    'ver `plan.md` › F-12 y `plan.md` › Casos.',
    'ver `plan.md` y `README.md` › Cómo se usa.',
    'los scripts de la demo ya andan.',
  ])('no avisa de lo bien citado: %s', (contexto) => {
    expect(avisos(contexto)).toEqual([])
  })

  it.each([
    ['en Scripts › Elegir la luz.', 'Elegir la luz'],
    ['con `scripts.md` › «Elegir la luz».', 'Elegir la luz'],
    ['en Scripts › Jugar el borrador viejo.', 'Jugar el borrador viejo'],
    ['con «Elegir la luz» (`scripts.md`).', 'Elegir la luz'],
    ['con «Jugar el borrador» (`scripts.md`) y «Elegir la luz» (`scripts.md`).', 'Elegir la luz'],
    ['con «Elegir la luz» (`scripts.md`) y `scripts.md` › Jugar el borrador.', 'Elegir la luz'],
  ])('avisa del script que no existe y dice la forma correcta: %s', (contexto, nombre) => {
    const r = avisos(contexto)
    expect(r).toHaveLength(1)
    expect(r[0]).toContain(`Q-3: nombra el script «${nombre}» y no sale su botón`)
    expect(r[0]).toContain('`scripts.md` › Jugar el borrador')
  })

  it.each(['el de la luz está en `scripts.md`.', 'con `scripts.md` › Notas.', 'en Scripts › Notas.'])(
    'avisa si cita scripts.md y no se reconoce ningún script: %s',
    (contexto) => {
      expect(avisos(contexto)).toEqual([expect.stringContaining('no se reconoce ningún script')])
    },
  )

  it('avisa también si el proyecto no tiene scripts.md', () => {
    expect(avisos('con `scripts.md` › Jugar.', [])).toHaveLength(1)
    expect(avisos('en Scripts › Jugar.', [])).toHaveLength(1)
  })

  it('avisa de la sección que no está en el documento citado', () => {
    for (const cita of ['Etapa 5', '«Etapa 5»'])
      expect(avisos(`ver \`plan.md\` › ${cita}.`)).toEqual([
        expect.stringContaining('Q-3: cita «Etapa 5» de `docs/plan.md`, que no tiene un título así'),
      ])
    expect(avisos('ver `plan.md` › F-99.')).toHaveLength(1)
  })
})
