// T-180: el aviso de una pregunta o un trabajo mal escrito nombra lo que sobra o lo que falta.
import { describe, expect, it } from 'vitest'
import { queFallaEnPregunta, queFallaEnTrabajo } from '../src/main/core/cabezas'
import { reglaPreguntas } from '../src/main/core/control/preguntas'

const detalle = (cabeza: string) => queFallaEnPregunta(cabeza).split(': ').slice(1).join(': ')

describe('queFallaEnPregunta', () => {
  it('lo que sobra después de la negrita, y adónde va', () => {
    expect(detalle('**Q-1 — ¿La lista guarda lo anotado al cerrar?** (decisión)')).toBe(
      'sobra «(decisión)» después de la negrita: el tipo va en la línea `Tipo:` de abajo',
    )
    expect(detalle('**Q-1 — Probá** frena')).toContain('el tipo va en la línea `Tipo:`')
    expect(detalle('**Q-1** — Probá la lista')).toBe(
      'la negrita cierra después del código: el código y el título van juntos, `**Q-n — título**`',
    )
    expect(detalle('**Q-1 — Probá** la lista nueva')).toBe(
      'sobra «la lista nueva» después de la negrita: lo demás va en las líneas de abajo, con sangría (`Contexto:`)',
    )
  })

  it('lo que falta o está distinto', () => {
    expect(detalle('Q-7 — Sin negrita')).toBe('falta la negrita: `**Q-7 — título**`')
    expect(detalle('**Q-7 - Guion corto**')).toBe(
      'entre el código y el título va una raya larga « — », no «-»',
    )
    expect(detalle('**Q-7: Dos puntos**')).toBe('entre el código y el título va una raya larga « — », no «:»')
    expect(detalle('**Q-7 Sin raya**')).toBe('falta la raya larga « — » entre el código y el título')
    expect(detalle('**Q-7—Pegada**')).toBe('la raya larga va con un espacio a cada lado')
    expect(detalle('**Q7 — Sin guion**')).toBe('el código va así: `Q-7`')
    expect(detalle('**Q-7 — Sin cerrar')).toBe('falta cerrar la negrita al final del título: `**`')
    expect(detalle('__Q-7 — Guiones bajos__')).toBe('la negrita va con asteriscos, `**…**`')
    expect(detalle('**Q-7 — **')).toBe('falta el título después de la raya')
    expect(detalle('**¿Lista o grilla?**')).toContain('falta el código al principio')
  })

  it('junta varios problemas en una frase', () => {
    expect(detalle('Q-7 - Sin negrita y con guion')).toBe(
      'falta la negrita: `**Q-7 — título**`; entre el código y el título va una raya larga « — », no «-»',
    )
  })
})

describe('queFallaEnTrabajo', () => {
  const det = (t: string) => queFallaEnTrabajo(t).split(': ').slice(1).join(': ')
  it('nombra lo que sobra o falta', () => {
    expect(det('Sin código')).toContain('falta el código al principio')
    expect(det('T12 — Sin guion')).toBe('el código va así: `T-12`')
    expect(det('**T-12 — Con negrita**')).toBe('el título va sin negrita')
    expect(det('T-12 Sin raya')).toBe('falta la raya « — » entre el código y el título')
    expect(det('T-12 —')).toBe('falta el título después de la raya')
  })
})

describe('el control con el aviso nuevo', () => {
  it('la pregunta de la demo: dice qué sobra', () => {
    const texto = `# Estado\n\n## Preguntas abiertas\n- **Q-1 — ¿La lista guarda lo anotado al cerrar?** (decisión)\n  Tipo: decisión\n`
    const a = {
      estados: [{ ruta: 'docs/estado.md', texto }],
      frentes: [],
    } as unknown as Parameters<typeof reglaPreguntas>[0]
    const avisos = reglaPreguntas(a)
    expect(avisos.map((x) => x.texto)).toEqual([
      'el ítem no empieza con `**Q-n — título**` (en negrita, con raya larga): sobra «(decisión)» después de la negrita: el tipo va en la línea `Tipo:` de abajo',
    ])
    expect(avisos[0]?.linea).toBe(4)
  })
})
