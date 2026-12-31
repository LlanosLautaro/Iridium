// OR-I1: el vocabulario, las preguntas con frente y en pausa, `trabajo.md` y el control (frente Orden).
import { describe, expect, it } from 'vitest'
import {
  type ArchivosControl,
  correrControl,
  mensajeDelControl,
  tieneFramework,
} from '../src/main/core/control'
import { leerEstado, leerEstadoViejo } from '../src/main/core/estados'
import { contarPendientes, leerTipo } from '../src/main/core/pendientes'
import { leerTrabajo } from '../src/main/core/trabajo'

const ESTADO_BIEN = `# Estado del proyecto

**Última actualización:** 2026-11-06

## Hito actual
10 — Operación — en curso

## Progreso de hitos
| # | Hito | Estado | Documento |
|---|---|---|---|
| 0 | Idea cruda | hecho | \`00-idea.md\` |
| 1 | Exploración | en curso | \`01-exploracion.md\` |

## Preguntas abiertas
- **Q-3 — ¿Lista o grilla?**
  Tipo: decisión · frena
  Contexto: \`04-ux.md\` › Pantalla principal.
  Opciones: A) Lista (recomendada) · B) Grilla
- **Q-4 — Prueba la primera versión**
  Tipo: prueba · Frente: Compartir
  - [ ] Se puede crear una nota

## Próximo paso
Construir la grilla.
`

const TRABAJO_BIEN = `# Trabajo

## T-1 — Bandeja agrupada por frente
Estado: pendiente · Frente: Orden · Fecha: 2026-11-05 · Origen: D-091
Con filtros arriba.

## T-2 — Otra idea
Estado: nueva · Fecha: 2026-11-06
`

function archivos(cambios: Partial<ArchivosControl> = {}, estado = ESTADO_BIEN): ArchivosControl {
  return {
    estados: [{ ruta: 'docs/estado.md', texto: estado }],
    trabajo: TRABAJO_BIEN,
    respuestas: new Map(),
    documentos: [],
    frentes: [
      { carpeta: 'orden', nombre: 'Orden' },
      { carpeta: 'compartir', nombre: 'Compartir' },
    ],
    ...cambios,
  }
}

const reglas = (a: ArchivosControl) => correrControl(a).map((x) => `${x.regla}: ${x.texto}`)

describe('el vocabulario de estados (OR-5)', () => {
  it('lee las palabras con acentos, mayúsculas, género y texto de más', () => {
    expect(leerEstado('Hecha')).toBe('hecho')
    expect(leerEstado('**en curso**: la arquitectura')).toBe('en curso')
    expect(leerEstado('En pausa')).toBe('en pausa')
    expect(leerEstado('descartada (no va)')).toBe('descartado')
    expect(leerEstado('nueva')).toBe('nueva')
  })
  it('las palabras de antes no son del vocabulario, pero se traducen en un framework viejo', () => {
    expect(leerEstado('completo')).toBeNull()
    expect(leerEstadoViejo('completo (portón aprobado)')).toBe('hecho')
    expect(leerEstadoViejo('saltado')).toBe('descartado')
    expect(leerEstadoViejo('reabierto')).toBe('en curso')
    expect(leerEstadoViejo('cualquier cosa')).toBeNull()
  })
})

describe('las preguntas con frente y en pausa (OR-3, OR-6)', () => {
  it('lee el frente en la línea Tipo o en una propia, y en pausa', () => {
    expect(leerTipo('Tipo: tarea · frena · Frente: Compartir')).toEqual({
      tipo: 'tarea',
      frena: true,
      enPausa: false,
      frente: 'Compartir',
    })
    expect(leerTipo('Tipo: consulta · en pausa\nFrente: Orden')).toMatchObject({
      enPausa: true,
      frente: 'Orden',
    })
    expect(leerTipo('Contexto: nada')).toMatchObject({
      tipo: 'consulta',
      frente: null,
    })
  })
  it('las que están en pausa no cuentan', () => {
    const estado = `## Preguntas abiertas
- **Q-1 — Una**
  Tipo: consulta · en pausa
- **Q-2 — Otra**
  Tipo: decisión · frena
`
    expect(contarPendientes([estado], () => null)).toEqual({
      sinResponder: 1,
      frenan: 1,
      respondidas: 0,
    })
  })
})

describe('trabajo.md (D-094)', () => {
  it('lee los ítems con sus datos y su texto', () => {
    const { items, problemas } = leerTrabajo(TRABAJO_BIEN)
    expect(problemas).toEqual([])
    expect(items[0]).toMatchObject({
      codigo: 'T-1',
      titulo: 'Bandeja agrupada por frente',
      estado: 'pendiente',
      frente: 'Orden',
      fecha: '2026-11-05',
      origen: 'D-091',
      texto: 'Con filtros arriba.',
    })
    expect(items[1]).toMatchObject({
      codigo: 'T-2',
      estado: 'nueva',
      frente: null,
      texto: '',
    })
  })

  it('lee de quién es la idea y la dirección de un enlace, con sus `_` (D-130)', () => {
    const { items } = leerTrabajo(`# Trabajo

## T-1 — Mía
Estado: nueva · Idea: usuario · Fecha: 2026-11-16

## T-2 — mi_org/mi_repo
Estado: hecho · **Idea:** enlace · Enlace: <https://github.com/mi_org/mi_repo>
Mirar los hooks.

## T-3 — De la IA
Estado: pendiente · Idea: ia

## T-4 — Sin idea
Estado: nueva
`)
    expect(items.map((i) => [i.idea, i.enlace])).toEqual([
      ['usuario', null],
      ['enlace', 'https://github.com/mi_org/mi_repo'],
      ['IA', null],
      [null, null],
    ])
    expect(items[1]?.texto).toBe('Mirar los hooks.')
    expect(items[3]?.ideaTexto).toBeNull()
  })
})

describe('el control (OR-2)', () => {
  it('un proyecto bien escrito da cero', () => {
    expect(correrControl(archivos())).toEqual([])
  })

  it('una pregunta suelta y una con título `### Q-n` (A-14, A-15)', () => {
    const estado = ESTADO_BIEN.replace(
      '## Próximo paso',
      'Q-9 — ¿Algo suelto?\n### Q-10 — Como título\nTipo: consulta\n\n## Próximo paso',
    )
    const r = reglas(archivos({}, estado))
    expect(r).toContainEqual(expect.stringMatching(/^preguntas: texto suelto/))
    expect(r).toContainEqual(expect.stringMatching(/^preguntas: la pregunta es un título/))
  })

  it('una prueba con opciones y sin casillas (A-13)', () => {
    const estado = ESTADO_BIEN.replace(
      '  - [ ] Se puede crear una nota',
      '  Opciones: A) Todo bien (recomendada) · B) Algo falla',
    )
    const r = reglas(archivos({}, estado))
    expect(r).toContain('preguntas: Q-4: una prueba va solo con casillas, sin «Opciones:»')
    expect(r).toContain('preguntas: Q-4: una prueba lleva un `- [ ]` corto por cosa a mirar')
  })

  it('una decisión sin Tipo, con opciones en la misma línea o sin recomendada', () => {
    const sinTipo = ESTADO_BIEN.replace('  Tipo: decisión · frena\n', '')
    expect(reglas(archivos({}, sinTipo))).toContain(
      'preguntas: Q-3: falta la línea «Tipo:» debajo del título',
    )
    const enLinea = ESTADO_BIEN.replace(
      '  Contexto: `04-ux.md` › Pantalla principal.\n  Opciones:',
      '  Contexto: `04-ux.md` › Pantalla principal. Opciones:',
    )
    expect(reglas(archivos({}, enLinea))).toContain('preguntas: Q-3: «Opciones:» va en una línea propia')
    const sinRecomendada = ESTADO_BIEN.replace(' (recomendada)', '')
    expect(reglas(archivos({}, sinRecomendada))).toContain(
      'preguntas: Q-3: falta marcar la opción (recomendada)',
    )
  })

  it('una opción con su letra dos veces, como dejó anotar_pregunta en R-188', () => {
    const repetida = ESTADO_BIEN.replace(
      'A) Lista (recomendada) · B) Grilla',
      'A) A) Lista (recomendada) · B) B) Grilla',
    )
    expect(reglas(archivos({}, repetida))).toContain(
      'preguntas: Q-3: la opción A lleva su letra dos veces: «A) A) …»',
    )
  })

  describe('«Qué se decide» y lo que cambia (D-325)', () => {
    const NUEVA = ESTADO_BIEN.replace(
      '- **Q-3 — ¿Lista o grilla?**',
      '- **Q-3 — ¿La pantalla principal es una lista o una grilla?**',
    )
      .replace(
        '  Tipo: decisión · frena\n',
        '  Tipo: decisión · frena\n  Decide: cómo se ve la pantalla principal. Frena la UX.\n',
      )
      .replace(
        '  Opciones: A) Lista (recomendada) · B) Grilla',
        '  Opciones:\n  A) Lista (recomendada: entra más) — sigo con la UX; entran 20 por pantalla\n  B) Grilla — las fotos se ven mejor; entran 8',
      )
    const alDia = (readme: string) => ({ documentos: [{ ruta: 'docs/README.md', texto: readme }] })
    const README_AL_DIA =
      '# Docs\n\n**Framework:** 2026-12-09 · Las decisiones dicen qué se decide y qué cambia\n'
    const preguntas = (r: string[]) => r.filter((x) => x.startsWith('preguntas:'))

    it('una decisión bien escrita, con una opción por renglón, no tiene avisos', () => {
      expect(preguntas(reglas(archivos(alDia(README_AL_DIA), NUEVA)))).toEqual([])
    })

    it('las preguntas de antes siguen valiendo sin «Decide:» mientras el proyecto no está al día', () => {
      expect(preguntas(reglas(archivos({}, ESTADO_BIEN)))).toEqual([])
      const viejo = alDia(
        '# Docs\n\n**Framework:** 2026-12-07 · Las versiones que se publican pasan el repaso',
      )
      expect(preguntas(reglas(archivos(viejo, ESTADO_BIEN)))).toEqual([])
    })

    it('al día con la novedad, toda decisión lleva «Decide:» y cada opción lo que cambia', () => {
      const r = preguntas(reglas(archivos(alDia(README_AL_DIA), ESTADO_BIEN)))
      expect(r).toContainEqual(
        expect.stringMatching(/^preguntas: Q-3: una decisión lleva debajo de «Tipo:» la línea «Decide:»/),
      )
      expect(r).toContainEqual(
        expect.stringMatching(/^preguntas: Q-3: las opciones A, B no dicen qué cambia/),
      )
      const despues = alDia('**Framework:** 2027-01-02')
      expect(preguntas(reglas(archivos(despues, ESTADO_BIEN))).length).toBeGreaterThan(0)
    })

    it('con «Decide:», una opción sin lo que cambia, el «¿Va así?» solo y la opción que repite Otro', () => {
      const mal = NUEVA.replace(
        '¿La pantalla principal es una lista o una grilla?',
        '¿Va así la pantalla principal?',
      ).replace(
        '  B) Grilla — las fotos se ven mejor; entran 8',
        '  B) Grilla\n  C) Otra cosa (cuéntalo en Otro) — la vemos',
      )
      const r = preguntas(reglas(archivos({}, mal)))
      expect(r).toContain(
        'preguntas: Q-3: el título nombra lo que se elige («¿La primera versión trae X o espera?»), no solo «¿Va así…?»',
      )
      expect(r).toContainEqual(expect.stringMatching(/^preguntas: Q-3: la opción B no dice qué cambia/))
      expect(r).toContain('preguntas: Q-3: la opción C repite «Otro», que Iridium ya suma: sacala')
      const vacia = NUEVA.replace('Decide: cómo se ve la pantalla principal. Frena la UX.', 'Decide:')
      expect(preguntas(reglas(archivos({}, vacia)))).toContain(
        'preguntas: Q-3: «Decide:» está vacía: qué se elige, por qué ahora y qué frena',
      )
    })
  })

  it('un tipo o un frente que no existen', () => {
    const estado = ESTADO_BIEN.replace('Tipo: decisión · frena', 'Tipo: urgente · frena · Frente: Diseño')
    const r = reglas(archivos({}, estado))
    expect(r).toContainEqual(expect.stringContaining('«urgente» no es un tipo'))
    expect(r).toContainEqual(expect.stringContaining('el frente «Diseño» no existe'))
  })

  it('una prueba fuera de Preguntas abiertas (A-14)', () => {
    const estado = ESTADO_BIEN.replace(
      '## Próximo paso',
      '## Verificación manual pendiente\n- [ ] Abrir\n\n## Próximo paso',
    )
    expect(reglas(archivos({}, estado))).toContainEqual(
      expect.stringMatching(/fuera de «Preguntas abiertas»/),
    )
  })

  it('una respuesta sin «Procesada» cuya pregunta ya salió (A-17)', () => {
    const respuestas = new Map([
      ['Q-1', '# Q-1 — Vieja\n\n**Opción:** A) Sí\n'],
      ['Q-2', '# Q-2 — Hecha\n\n**Opción:** A) Sí\n\n> Procesada el 2026-11-01 → D-3\n'],
      ['Q-3', '# Q-3 — ¿Lista o grilla?\n\n**Opción:** A) Lista\n'],
    ])
    const r = correrControl(archivos({ respuestas }))
    expect(r.map((x) => x.archivo)).toEqual(['docs/respuestas/Q-1.md'])
  })

  it('una prueba aprobada provisionalmente: procesada lleva `provisional`, y la palabra no va en otra (T-164)', () => {
    const provisional = (procesada: boolean) =>
      `# Q-4 — Prueba la primera versión\n\n**Opción:** Aprobada provisionalmente: sigue.\n\n- [ ] Se puede crear una nota\n${
        procesada ? '\n> Procesada el 2026-12-02 → provisional\n' : ''
      }`
    const marcada = ESTADO_BIEN.replace(
      'Tipo: prueba · Frente: Compartir',
      'Tipo: prueba · provisional · Frente: Compartir',
    )
    const textos = (respuestas: Map<string, string>, estado = ESTADO_BIEN) =>
      correrControl(archivos({ respuestas }, estado)).map((x) => x.texto)
    // Procesada sin la palabra: se marca; con ella, bien.
    expect(textos(new Map([['Q-4', provisional(true)]]))).toEqual([
      'Q-4: el usuario la aprobó provisionalmente y ya la procesaste: sigue abierta con `provisional` en su «Tipo:»',
    ])
    expect(textos(new Map([['Q-4', provisional(true)]]), marcada)).toEqual([])
    // Sin procesar todavía, o ya contestada de verdad esperando a la IA: bien.
    expect(textos(new Map([['Q-4', provisional(false)]]))).toEqual([])
    expect(
      textos(
        new Map([['Q-4', '# Q-4 — Prueba la primera versión\n\n- [x] Se puede crear una nota\n']]),
        marcada,
      ),
    ).toEqual([])
    // La palabra sin que el usuario la haya aprobado así, o en algo que no es una prueba.
    expect(textos(new Map(), marcada)).toEqual([
      'Q-4: `provisional` va solo en una prueba que el usuario aprobó provisionalmente desde la Bandeja',
    ])
    const decision = ESTADO_BIEN.replace('Tipo: decisión · frena', 'Tipo: decisión · provisional')
    expect(textos(new Map(), decision)).toContain(
      'Q-3: `provisional` va solo en una prueba que el usuario aprobó provisionalmente',
    )
    // Y no cuenta como palabra desconocida.
    expect(textos(new Map(), decision).some((t) => t.includes('no es una palabra'))).toBe(false)
  })

  it('trabajo.md: falta, estado fuera del vocabulario, frente que no existe y código repetido', () => {
    expect(reglas(archivos({ trabajo: null }))).toEqual([
      'trabajo: falta `docs/trabajo.md` (las ideas y los pendientes)',
    ])
    const trabajo = `${TRABAJO_BIEN}\n## T-2 — Repetida\nEstado: terminado · Frente: Diseño\n\n## Sin código\nEstado: nueva\n`
    const r = reglas(archivos({ trabajo }))
    expect(r).toContain('trabajo: T-2: el código está repetido: renumera el más nuevo')
    expect(r).toContainEqual(expect.stringContaining('«terminado» no es un estado'))
    expect(r).toContain('trabajo: T-2: el frente «Diseño» no existe')
    expect(r).toContainEqual(
      expect.stringContaining('trabajo: el título no empieza con `T-n — `: falta el código'),
    )
  })

  it('trabajo.md: el título largo de una idea del usuario evaluada o aprobada; ni la nueva sin evaluar ni la hecha (D-203)', () => {
    const largo =
      'que las consolas vengan dentro de iridium, como colapsable en algún lugar que no ocupe espacio y con varias'
    const trabajo = `${TRABAJO_BIEN}
## T-3 — ${largo}
Estado: nueva · Idea: usuario · Fecha: 2026-11-20

## T-4 — ${largo}
Estado: nueva · Idea: usuario · Fecha: 2026-11-20
Evaluada el 2026-11-27: mediana, del Núcleo.

## T-5 — ${largo}
Estado: pendiente · Idea: usuario · Fecha: 2026-11-20

## T-6 — ${largo}
Estado: hecho · Idea: usuario · Fecha: 2026-11-20
Evaluada el 2026-11-21: chica.

## T-7 — Las consolas adentro de Iridium
Estado: en curso · Idea: usuario · Fecha: 2026-11-20

## T-8 — ${largo}
Estado: pendiente · Idea: IA · Fecha: 2026-11-20
`
    const r = reglas(archivos({ trabajo })).filter((x) => x.includes('el título es todo'))
    expect(r).toEqual([
      'trabajo: T-4: el título es todo lo que escribió el usuario: ponle uno corto (de tres a ocho palabras) y pasa su texto tal cual al principio de su nota `docs/ideas/T-4.md`',
      'trabajo: T-5: el título es todo lo que escribió el usuario: ponle uno corto (de tres a ocho palabras) y pasa su texto tal cual al principio de su nota `docs/ideas/T-5.md`',
    ])
  })

  it('trabajo.md: las ideas con `Idea:` desconocido, un enlace sin dirección y una nota sin su T-n (D-130)', () => {
    const trabajo = `${TRABAJO_BIEN}
## T-3 — Rara
Estado: nueva · Idea: alguien

## T-4 — Un enlace
Estado: nueva · Idea: enlace

## T-5 — Otro enlace
Estado: nueva · Idea: enlace · Enlace: github.com/x

## T-6 — Bien
Estado: nueva · Idea: enlace · Enlace: https://github.com/x/y
`
    const nota = (ruta: string) => ({ ruta, texto: '```\n┌─ ⚙ ─┐\n```\n' })
    const r = reglas(
      archivos({
        trabajo,
        documentos: [nota('docs/ideas/T-6.md'), nota('docs/ideas/T-9.md')],
      }),
    )
    expect(r).toEqual([
      'trabajo: T-3: «Idea: alguien» no se entiende (usuario, IA, enlace o pedido)',
      'trabajo: T-4: un enlace para revisar lleva «Enlace: https://…» en su línea de datos',
      'trabajo: T-5: un enlace para revisar lleva «Enlace: https://…» en su línea de datos',
      'trabajo: la nota no tiene su T-9 en `docs/trabajo.md`: si lo renumeraste, renombra la nota y su carpeta de imágenes',
    ])
  })

  it('un estado fuera del vocabulario en una tabla y los campos que faltan', () => {
    const estado = ESTADO_BIEN.replace('| hecho |', '| completo |')
      .replace('**Última actualización:** 2026-11-06\n', '')
      .replace('10 — Operación — en curso', '10 — Operación')
    const r = correrControl(archivos({}, estado))
    expect(r).toContainEqual(expect.objectContaining({ regla: 'estados', linea: 10 }))
    expect(r.filter((x) => x.regla === 'campos')).toHaveLength(2)
  })

  it('«En qué estamos ahora» largo: más de cinco renglones o de 2500 caracteres (T-279)', () => {
    const con = (seccion: string) =>
      ESTADO_BIEN.replace(
        '## Preguntas abiertas',
        `## En qué estamos ahora\n${seccion}\n\n## Preguntas abiertas`,
      )
    const presente = (estado: string) =>
      correrControl(archivos({}, estado)).filter((x) => x.regla === 'presente')
    const renglon = (i: number) => `**2026-12-1${i}, algo** que se hizo.`
    const antes = '**Antes:** en `10-operacion.md`.'
    expect(presente(con([...[1, 2, 3, 4].map(renglon), antes].join('\n')))).toEqual([])
    const seis = presente(con([...[1, 2, 3, 4, 5].map(renglon), antes].join('\n')))
    expect(seis).toEqual([expect.objectContaining({ archivo: 'docs/estado.md', linea: 14 })])
    expect(seis[0]?.texto).toMatch(/^«En qué estamos ahora» tiene 6 renglones: va hasta 5 renglones/)
    const largo = presente(con(['x'.repeat(1300), 'y'.repeat(1300)].join('\n')))
    expect(largo[0]?.texto).toMatch(/tiene 2600 caracteres/)
    // Solo el general: el `estado.md` de un frente lleva lo suyo.
    const frente = {
      ruta: 'docs/modulos/orden/estado.md',
      texto: con([1, 2, 3, 4, 5, 6].map(renglon).join('\n')),
    }
    const a = archivos()
    expect(
      correrControl({ ...a, estados: [...a.estados, frente] }).filter((x) => x.regla === 'presente'),
    ).toEqual([])
  })

  it('un dibujo con un símbolo que no está en la letra (R-13)', () => {
    const documentos = [
      {
        ruta: 'docs/04-ux.md',
        texto: '# UX\n\n```\n┌──────┐\n│ ⚙ Ajustes │\n└──────┘\n```\n\n## Pantalla principal\n',
      },
      {
        ruta: 'docs/bien.md',
        texto: '```\n┌──┐\n│ ● ✓ → │\n└──┘\n```\n\n```\nnpm ⚙ sin cuadro\n```\n',
      },
    ]
    const r = correrControl(archivos({ documentos }))
    expect(r).toEqual([
      expect.objectContaining({
        regla: 'dibujos',
        archivo: 'docs/04-ux.md',
        linea: 3,
      }),
    ])
    expect(r[0]?.texto).toContain('⚙')
  })

  it('un dibujo con renglones más anchos o más cortos que su marco, desde la novedad (T-253, R-199)', () => {
    const roto = [
      '# UX',
      '',
      '```',
      '┌──────┬──────┐',
      '│ Alfa │ Beta │',
      '│ Gamma, más larga │ x │',
      '├──────┼──────┤',
      '│ ok   │ ok   │',
      '│ corto│ ok │',
      '└──────┴──────┘',
      '```',
      '',
    ].join('\n')
    const parejo = [
      '```',
      ' ┌ Título ───┐  ┌──┐',
      ' │ ● ✓ →     │  │◆ │',
      ' │ ┌───┐     │  └──┘',
      ' │ │ x │ [Ir]│',
      ' │ └───┘     │',
      ' └───────────┘',
      '```',
      '',
      '```',
      '┌──┐ sin cerrar',
      'texto suelto que no es del marco',
      '```',
      '',
    ].join('\n')
    const corto = '```\n┌────┐\n│ ab │\n└───┘\n```\n'
    const readme = (fecha: string) => ({
      ruta: 'docs/README.md',
      texto: `# Docs\n\n**Framework:** ${fecha}\n`,
    })
    const documentos = [
      { ruta: 'docs/04-ux.md', texto: roto },
      { ruta: 'docs/bien.md', texto: parejo },
      { ruta: 'docs/cierre.md', texto: corto },
    ]
    const dibujos = (r: ReturnType<typeof correrControl>) => r.filter((x) => x.regla === 'dibujos')
    const al = dibujos(
      correrControl(
        archivos({
          documentos: [readme('2026-12-11 · Los dibujos en texto tienen el marco parejo'), ...documentos],
        }),
      ),
    )
    expect(al.map((x) => [x.archivo, x.linea])).toEqual([
      ['docs/04-ux.md', 6],
      ['docs/cierre.md', 4],
    ])
    expect(al[0]?.texto).toContain('renglón 6')
    expect(al[0]?.texto).toContain('(y 1 renglón más)')
    // Antes de ponerse al día con la novedad, no se pide.
    expect(dibujos(correrControl(archivos({ documentos: [readme('2026-12-10'), ...documentos] })))).toEqual(
      [],
    )
  })

  it('un comentario anotado: apunta a su T-n y se cierra cuando está hecho (R-12)', () => {
    const r = (n: number, historia: string) => ({
      ruta: `docs/revision/R-${n}.md`,
      texto: `# R-${n} — Un comentario

**Estado:** anotado

## Comentario
Algo

## Historia
- 2026-11-06 08:48 — dejado
${historia}
`,
    })
    const trabajo = `${TRABAJO_BIEN}
## T-3 — Ya hecho
Estado: hecho · Fecha: 2026-11-06 · Origen: R-12

## T-4 — Hecho, citado en el comentario
Estado: hecho · Fecha: 2026-11-06

## T-5 — Un arreglo que nació de un comentario
Estado: hecho · Fecha: 2026-11-06 · Origen: R-16
`
    const documentos = [
      r(10, '- 2026-11-06 09:00 — anotado por la IA: T-1 (en la próxima iteración)'),
      r(11, '- 2026-11-06 09:00 — anotado por la IA: en el Backlog'),
      r(12, '- 2026-11-06 09:00 — anotado por la IA: en el plan'),
      r(
        13,
        '- 2026-11-06 09:00 — anotado por la IA: T-2\n- 2026-11-06 10:00 — anotado por la IA: T-4 (se hace en OR-I2)',
      ),
      {
        ...r(14, '- 2026-11-06 09:00 — cerrado por la IA: hecho'),
        texto: r(14, '').texto.replace('anotado', 'cerrado'),
      },
      // El porqué nombra un T-n hecho, pero el suyo es T-1, pendiente: no se pide cerrarlo (T-263).
      r(15, '- 2026-11-06 09:00 — anotado por la IA: T-1 (va sola, después de T-4)'),
      // T-5 nació de R-16 y está hecho, pero el suyo es T-1: el Origen no cuenta si la línea nombra su T-n.
      r(16, '- 2026-11-06 09:00 — anotado por la IA: T-1 (más adelante)'),
    ]
    const avisos = correrControl(archivos({ trabajo, documentos })).filter((a) => a.regla === 'revision')
    expect(avisos.map((a) => [a.archivo, a.texto.split(':')[0]])).toEqual([
      ['docs/revision/R-11.md', 'R-11'],
      ['docs/revision/R-12.md', 'R-12'],
      ['docs/revision/R-13.md', 'R-13'],
    ])
    expect(avisos[0]?.texto).toContain('sin su `T-n`')
    expect(avisos[1]?.texto).toContain('T-3 ya está hecho: ciérralo')
    expect(avisos[2]?.texto).toContain('T-4 ya está hecho')
  })

  it('el mensaje para la IA y cuándo corre', () => {
    const m = mensajeDelControl([
      {
        regla: 'preguntas',
        archivo: 'docs/estado.md',
        linea: 4,
        texto: 'Q-1: falta «Tipo:»',
      },
    ])
    expect(m).toBe(
      'El control de Iridium encontró esto mal escrito; corrígelo y no hagas nada más:\n\n- `docs/estado.md:4` — Q-1: falta «Tipo:»',
    )
    expect(tieneFramework('# Docs\n\n**Framework:** 2026-11-06\n')).toBe(true)
    expect(tieneFramework('**Formato de la guía:** 2026-11-01')).toBe(false)
    expect(tieneFramework(null)).toBe(false)
  })
})
