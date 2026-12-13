// T-259 (D-340): desde el hito 4 la UX se ve en maquetas vivas con color. El framework lo dice en las referencias 04 y
// 06 y en su novedad; el control, mientras el hito 4 está en curso en un proyecto al día, pide que cada pantalla `W-n`
// cite su maqueta (que exista) y que `04-ux.md` lleve `## Dirección provisional`.
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { type ArchivosControl, correrControl } from '../src/main/core/control'
import {
  NOVEDAD_UX_MAQUETAS,
  pantallasDeUx,
  tieneDireccionProvisional,
} from '../src/main/core/control/ux-maquetas'
import { leerNovedades } from '../src/main/core/novedades-framework'

const FRAMEWORK = join(__dirname, '..', 'recursos', 'plugins', 'iridium', 'skills', 'iridium')

const ESTADO = (hito: string, filaUx: string, filaUi = 'pendiente') =>
  `# Estado\n\n## Hito actual\n${hito}\n\n## Progreso de hitos\n| # | Hito | Estado | Documento |\n|---|---|---|---|\n` +
  '| 0 | Idea cruda | hecho | `00-idea.md` |\n| 1 | Exploración | hecho | `01-exploracion.md` |\n' +
  '| 2 | Definición y alcance | hecho | `02-definicion.md` |\n| 3 | Investigación de dominio | descartado (trivial) | — |\n' +
  `| 4 | UX | ${filaUx} | \`04-ux.md\` |\n| 5 | Arquitectura técnica | pendiente | \`05-arquitectura.md\` |\n` +
  `| 6 | UI | ${filaUi} | \`06-ui.md\` |\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nSeguir.\n`

const AL_DIA = `# Docs\n\n**Framework:** ${NOVEDAD_UX_MAQUETAS.fecha} · ${NOVEDAD_UX_MAQUETAS.titulo}\n`
const ANTES = '# Docs\n\n**Framework:** 2026-12-13 · El informe del evaluador anota cuánto gastó\n'

const RUTA =
  '## Ruta\n- [x] Las preguntas del hito (Q-12)\n- [ ] Las maquetas (Q-13, grande)\n- [ ] El visto bueno del portón\n\n'

const UX = (cuerpo: string, direccion = true) =>
  `# UX\n\n${RUTA}` +
  (direccion ? '## Dirección provisional\nOscura y sobria, un acento verde (Q-13).\n\n' : '') +
  `## Pantallas\n${cuerpo}\n## Portón\n- [ ] Maquetas\n`

const W_INICIO =
  '### W-1 — Inicio\n- Propósito: ver las notas.\n- Maqueta: `diseno/pantallas/inicio.html`\n\n'
const W_SIN = '### W-2 — Ajustes\n- Propósito: cambiar el tema.\n\n'

function archivos(estado: string, readme: string, ux: string, maquetas: string[] = []): ArchivosControl {
  return {
    estados: [{ ruta: 'docs/estado.md', texto: estado }],
    trabajo: null,
    respuestas: new Map(),
    documentos: [
      { ruta: 'docs/README.md', texto: readme },
      { ruta: 'docs/04-ux.md', texto: ux },
    ],
    frentes: [],
    diseno: maquetas.length
      ? { textos: [], existentes: new Set(['README.md', 'tokens.css', ...maquetas]) }
      : null,
  }
}

const avisosUx = (a: ArchivosControl) => correrControl(a).filter((x) => x.regla === 'ux')

describe('las pantallas de un documento de UX', () => {
  it('cada W-n con las maquetas que cita su sección, hasta el próximo título de su nivel', () => {
    const p = pantallasDeUx(UX(W_INICIO + W_SIN))
    expect(p.map((x) => [x.codigo, x.maquetas])).toEqual([
      ['W-1', ['pantallas/inicio.html']],
      ['W-2', []],
    ])
    expect(p[0]?.linea).toBe(UX(W_INICIO).split('\n').indexOf('### W-1 — Inicio') + 1)
  })

  it('una versión citada también cuenta; un W-n dentro de un bloque de código no', () => {
    const p = pantallasDeUx(
      '# UX\n### W-3 — Mapa\nVer `diseno/versiones/mapa/b.html`.\n```\n### W-9 — No\n```\n',
    )
    expect(p.map((x) => [x.codigo, x.maquetas])).toEqual([['W-3', ['versiones/mapa/b.html']]])
  })

  it('la dirección provisional, con o sin tilde', () => {
    expect(tieneDireccionProvisional('# UX\n## Dirección provisional\nx')).toBe(true)
    expect(tieneDireccionProvisional('# UX\n## Direccion provisional\nx')).toBe(true)
    expect(tieneDireccionProvisional('# UX\n### Dirección provisional\nx')).toBe(false)
  })
})

describe('el control de la UX en maquetas', () => {
  const EN_CURSO = ESTADO('4 — UX — en curso', 'en curso')

  it('bien escrita: cada pantalla con su maqueta y la dirección, sin avisos', () => {
    expect(avisosUx(archivos(EN_CURSO, AL_DIA, UX(W_INICIO), ['pantallas/inicio.html']))).toEqual([])
  })

  it('una pantalla sin maqueta, una maqueta que no está y la dirección que falta', () => {
    const textos = avisosUx(archivos(EN_CURSO, AL_DIA, UX(W_INICIO + W_SIN, false))).map((x) => x.texto)
    expect(textos).toHaveLength(3)
    expect(textos[0]).toMatch(/^W-1: cita la maqueta `diseno\/pantallas\/inicio\.html`, que no está/)
    expect(textos[1]).toMatch(/^W-2: cita su maqueta viva/)
    expect(textos[2]).toMatch(/falta `## Dirección provisional`/)
  })

  it('sin pantallas todavía no pide la dirección (se elige al empezar, con su pregunta)', () => {
    expect(avisosUx(archivos(EN_CURSO, AL_DIA, UX('', false)))).toEqual([])
  })

  it('un proyecto que no se puso al día con la novedad sigue como antes', () => {
    expect(avisosUx(archivos(EN_CURSO, ANTES, UX(W_SIN, false)))).toEqual([])
  })

  it('lo que ya pasó el hito 4 no cambia: con la UX hecha, nada', () => {
    const estado = ESTADO('6 — UI — en curso', 'hecho', 'en curso')
    expect(avisosUx(archivos(estado, AL_DIA, UX(W_SIN, false)))).toEqual([])
  })
})

describe('el framework', () => {
  it('las referencias 04 y 06 dicen lo de D-340', async () => {
    const ux = await readFile(join(FRAMEWORK, 'referencias', '04-ux.md'), 'utf8')
    const ui = await readFile(join(FRAMEWORK, 'referencias', '06-ui.md'), 'utf8')
    expect(ux).toContain('**0. Dirección provisional.**')
    expect(ux).toContain('**Estructuras lado a lado.**')
    expect(ux).toContain('## Dirección provisional')
    expect(ux).toContain('- Maqueta: `diseno/pantallas/…html`')
    expect(ux).not.toMatch(/baja fidelidad|sin colores ni estilo/)
    expect(ui).toContain('afina y pule esas mismas maquetas')
  })

  it('la novedad está, con su Solo si, y es la que el control mira', async () => {
    const { novedades, problemas } = leerNovedades(await readFile(join(FRAMEWORK, 'novedades.md'), 'utf8'))
    expect(problemas).toEqual([])
    const n = novedades.find((x) => x.titulo === NOVEDAD_UX_MAQUETAS.titulo)
    expect(n?.fecha).toBe(NOVEDAD_UX_MAQUETAS.fecha)
    expect(n?.texto ?? '').toContain('D-340')
  })
})
