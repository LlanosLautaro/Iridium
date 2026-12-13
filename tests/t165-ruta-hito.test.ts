// T-165 (D-278, D-327; `modulos/paralelo/definicion.md` › Parte 6): antes de operación, el hito en curso tiene su ruta
// y el avance solo toma de ella, frenando en el portón; los frentes se abren en cualquier hito pero no se adelantan al
// proyecto. Lo que se lee de un proyecto en disco (el Mapa, los pasos, la revisión) y el control.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { Documentos } from '../src/main/app/documentos'
import { mapaDe, pasosSolos, revisionDe } from '../src/main/app/mapa'
import { leerPreguntasAbiertas } from '../src/main/app/proyectos'
import { textoDe } from '../src/main/core/avance'
import { type ArchivosControl, correrControl } from '../src/main/core/control'
import { hitoQueEspera, hitosEnCurso, nombraConstruccion, pasoAdelantado } from '../src/main/core/ruta-hito'

const ESTADO = (hito: string, filas: string, preguntas = '(ninguna)', modulos = '') =>
  `# Estado\n\n## Hito actual\n${hito}\n\n## Progreso de hitos\n| # | Hito | Estado | Documento |\n|---|---|---|---|\n${filas}\n` +
  (modulos ? `\n## Módulos\n| Frente | Tipo | Paso | Estado |\n|---|---|---|---|\n${modulos}\n` : '') +
  `\n## Preguntas abiertas\n${preguntas}\n\n## Próximo paso\nSeguir.\n`

const FILAS_4 =
  '| 0 | Idea cruda | hecho | `00-idea.md` |\n| 1 | Exploración | hecho | `01-exploracion.md` |\n' +
  '| 2 | Definición y alcance | hecho | `02-definicion.md` |\n| 3 | Investigación de dominio | descartado (trivial) | — |\n' +
  '| 4 | UX | en curso | `04-ux.md` |\n| 5 | Arquitectura técnica | pendiente | `05-arquitectura.md` |'

const UX =
  '# UX\n\n## Ruta\n' +
  '- [x] Las preguntas del hito (Q-12)\n' +
  '- [ ] Las historias de usuario de lo Must (mediano, sola)\n' +
  '  - [ ] Cómo resuelven el vacío otras apps (chico, sola)\n' +
  '- [ ] Los flujos principales (mediano, sola)\n' +
  '- [ ] Repasar con vos los flujos (Q-15)\n' +
  '- [ ] El visto bueno del portón\n\n' +
  '## Portón\n- [ ] Historias escritas\n- [ ] Flujos escritos\n'

describe('las reglas de los hitos', () => {
  it('los hitos en curso antes de operación, del 1 al 9; en operación, ninguno', () => {
    expect(hitosEnCurso(ESTADO('4 — UX — en curso', FILAS_4))).toEqual([
      { numero: 4, nombre: 'UX', documento: '04-ux.md' },
    ])
    expect(
      hitosEnCurso(
        ESTADO(
          '10 — Operación — en curso',
          `${FILAS_4}\n| 10 | Operación | en curso | \`10-operacion.md\` |`,
        ),
      ),
    ).toEqual([])
    // El hito 0 es del usuario.
    expect(
      hitosEnCurso(ESTADO('0 — Idea cruda — en curso', '| 0 | Idea cruda | en curso | `00-idea.md` |')),
    ).toEqual([])
  })

  it('un frente se adelanta si su paso del 5 al 9 empezó antes que el proyecto llegue a ese hito', () => {
    const frente = (paso: string) =>
      `# Estado del módulo: Tablero\n\n## Progreso\n| Paso | Estado | Documento |\n|---|---|---|\n| 4. UX | hecho | \`ux.md\` |\n| ${paso} | en curso | — |\n`
    expect(pasoAdelantado(frente('5. Diseño técnico'), 4)).toBe('5. Diseño técnico')
    expect(pasoAdelantado(frente('5. Diseño técnico'), 5)).toBeNull()
    expect(pasoAdelantado(frente('7. Construcción'), 10)).toBeNull()
    expect(pasoAdelantado(frente('4. UX'), 2)).toBeNull()
  })

  it('la construcción es el paso que empieza con ella; el hito que espera un `depende`', () => {
    expect(nombraConstruccion('Construir el tablero')).toBe(true)
    expect(nombraConstruccion('La construcción del editor')).toBe(true)
    expect(nombraConstruccion('Escribir cómo se construye el editor')).toBe(false)
    expect(hitoQueEspera('El diseño técnico (cuando el proyecto llegue al hito 5)')).toBe(5)
    expect(hitoQueEspera('Lo de la otra PC')).toBeNull()
  })
})

describe('un proyecto en el hito 4, en disco', () => {
  let dir: string
  const escribir = async (ruta: string, texto: string) => {
    const archivo = join(dir, ruta)
    await mkdir(dirname(archivo), { recursive: true })
    await writeFile(archivo, texto)
  }
  const leer = async () => new Documentos().de(dir)

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'iridium-t165-'))
    await escribir(
      'docs/README.md',
      '# Docs\n\n**Framework:** 2026-12-10 · Los hitos tienen ruta y los frentes se abren en cualquier hito\n',
    )
    await escribir(
      'docs/estado.md',
      ESTADO(
        '4 — UX — en curso',
        FILAS_4,
        '- **Q-15 — Repasá los flujos**\n  Tipo: tarea\n  - [ ] Los leíste',
        '| Tablero (`modulos/tablero/estado.md`) | sección | 4. UX | en curso |\n' +
          '| Editor (`modulos/editor/estado.md`) | sección | 7. Construcción | en curso |',
      ),
    )
    await escribir('docs/04-ux.md', UX)
    await escribir(
      'docs/modulos/tablero/estado.md',
      '# Estado del módulo: Tablero\n\n**Toca:** `src/tablero/`\n\n## Ruta\n' +
        '- [ ] La UX del tablero (mediano, sola)\n' +
        '- [ ] El diseño técnico del tablero (mediano, depende; cuando el proyecto llegue al hito 5)\n' +
        '- [ ] Construir el tablero (grande, sola)\n',
    )
    await escribir(
      'docs/modulos/editor/estado.md',
      '# Estado del módulo: Editor\n\n**Toca:** `src/editor/`\n\n## Progreso\n| Paso | Estado | Documento |\n|---|---|---|\n' +
        '| 7. Construcción | en curso | — |\n\n## Ruta\n- [ ] La UX del editor (chico, sola)\n',
    )
    await escribir('docs/trabajo.md', '# Trabajo\n')
  })
  afterEach(async () => {
    await rm(dir, { recursive: true, force: true })
  })

  it('el Mapa muestra la ruta del hito en curso como su camino, con «Te espera» en la pregunta sin responder', async () => {
    const d = await leer()
    const mapa = mapaDe(d, await leerPreguntasAbiertas(dir))
    if (mapa.tipo !== 'mapa') throw new Error('sin mapa')
    const ux = mapa.hitos?.find((h) => h.texto === 'UX')
    expect(ux?.ramas.map((p) => [p.texto, p.marca, p.espera])).toEqual([
      ['Las preguntas del hito', 'hecho', null],
      ['Las historias de usuario de lo Must', 'viene', null],
      // La rama de un paso va en línea, después de él: el camino de los hitos dibuja un solo nivel.
      ['Cómo resuelven el vacío otras apps', 'viene', null],
      ['Los flujos principales', 'viene', null],
      ['Repasar con vos los flujos', 'viene', 'Q-15'],
      ['El visto bueno del portón', 'viene', null],
    ])
    expect(ux?.ramas.every((p) => p.ramas.length === 0)).toBe(true)
  })

  it('el avance solo toma el primer paso del camino del hito y sus ramas, en la carpeta; no los frentes que se adelantan', async () => {
    const pasos = pasosSolos(await leer(), await leerPreguntasAbiertas(dir), { ruta: dir, nombre: 'Alfa' })
    expect(pasos.map((p) => [p.frente, p.texto, p.carpeta, p.tamano, p.enCurso])).toEqual([
      ['Hito 4 — UX', 'Las historias de usuario de lo Must (hito 4)', '', 'mediano', true],
      ['Hito 4 — UX', 'Cómo resuelven el vacío otras apps (hito 4)', '', 'chico', true],
      // Del tablero, la UX; construirlo espera el hito 7 aunque diga `sola`. El editor está en Construcción: no va.
      ['Tablero', 'La UX del tablero', 'tablero', 'mediano', true],
    ])
    const primero = pasos[0]
    if (!primero) throw new Error('sin pasos')
    expect(textoDe({ tipo: 'paso', paso: primero })).toBe(
      'Avance solo: sigue con «Las historias de usuario de lo Must» del hito 4 — UX (`docs/04-ux.md`, línea 5, mediano).',
    )
  })

  it('nunca toma el visto bueno del portón ni lo que espera una pregunta', async () => {
    await escribir(
      'docs/04-ux.md',
      '# UX\n\n## Ruta\n- [x] Lo de antes\n- [ ] Repasar con vos los flujos (Q-15, chico, sola)\n- [ ] El visto bueno del portón\n',
    )
    const pasos = pasosSolos(await leer(), await leerPreguntasAbiertas(dir), { ruta: dir, nombre: 'Alfa' })
    expect(pasos.filter((p) => p.hito)).toEqual([])
  })

  it('la revisión pide la ruta del hito que no la tiene y avisa de los pasos que esperaban un hito que llegó', async () => {
    await rm(join(dir, 'docs/04-ux.md'))
    await escribir('docs/04-ux.md', '# UX\n\n## Portón\n- [ ] Historias\n')
    await escribir(
      'docs/modulos/tablero/estado.md',
      '# Estado del módulo: Tablero\n\n## Ruta\n- [x] La UX\n- [ ] La investigación del formato (mediano, depende; cuando el proyecto llegue al hito 4)\n',
    )
    const r = revisionDe(await leer(), { ruta: dir, nombre: 'Alfa' })
    expect(r.hitoSinRuta).toBe('4 — UX (`docs/04-ux.md`)')
    expect(r.llegaron).toEqual([
      { frente: 'Tablero', textos: ['La investigación del formato (cuando el proyecto llegue al hito 4)'] },
    ])
    expect(textoDe({ tipo: 'revision', revision: r })).toContain('el hito en curso no tiene ruta: 4 — UX')
  })

  it('la revisión pide el tamaño de los pasos del hito que no lo tienen, menos los que esperan al usuario', async () => {
    await escribir(
      'docs/04-ux.md',
      '# UX\n\n## Ruta\n- [ ] Los flujos\n- [ ] Repasar con vos (Q-15)\n- [ ] El visto bueno del portón\n',
    )
    const r = revisionDe(await leer(), { ruta: dir, nombre: 'Alfa' })
    expect(r.pasos).toContainEqual({
      frente: 'hito 4',
      cuantos: 2,
      textos: ['Los flujos', 'El visto bueno del portón'],
    })
    expect(r.hitoSinRuta).toBeNull()
  })
})

describe('el control de los hitos', () => {
  const general = (filas = FILAS_4, hito = '4 — UX — en curso', modulos = '') =>
    ESTADO(hito, filas, '- **Q-15 — Repasá los flujos**\n  Tipo: tarea\n  - [ ] Los leíste', modulos)
  const archivos = (
    ux: string | null,
    readme = '**Framework:** 2026-12-10 · Los hitos tienen ruta y los frentes se abren en cualquier hito',
    estado = general(),
    frentes: { ruta: string; texto: string }[] = [],
  ): ArchivosControl => ({
    estados: [{ ruta: 'docs/estado.md', texto: estado }, ...frentes],
    trabajo: '# Trabajo\n',
    respuestas: new Map([['Q-12', '# Q-12 — Algo\n']]),
    documentos: [
      { ruta: 'docs/README.md', texto: `# Docs\n\n${readme}\n` },
      ...(ux === null ? [] : [{ ruta: 'docs/04-ux.md', texto: ux }]),
    ],
    frentes: frentes.map((f) => ({ carpeta: f.ruta.split('/')[2] ?? '', nombre: 'Tablero' })),
  })
  const deRuta = (a: ArchivosControl) => correrControl(a).filter((x) => x.regla === 'ruta')

  it('una ruta de hito bien escrita no da avisos', () => {
    expect(deRuta(archivos(UX))).toEqual([])
  })

  it('el hito en curso sin ruta: aviso solo en un proyecto al día con la novedad', () => {
    expect(deRuta(archivos('# UX\n\n## Portón\n- [ ] Algo\n')).map((a) => a.texto)).toEqual([
      expect.stringContaining('el hito 4 está en curso y su documento no tiene `## Ruta`'),
    ])
    expect(
      deRuta(
        archivos(
          '# UX\n\n## Portón\n- [ ] Algo\n',
          '**Framework:** 2026-12-09 · Las decisiones dicen qué se decide y qué cambia',
        ),
      ),
    ).toEqual([])
  })

  it('la ruta termina en el visto bueno, nunca `sola`, y lo que sigue dice qué espera', () => {
    expect(
      deRuta(archivos('# UX\n\n## Ruta\n- [ ] Los flujos (mediano, sola)\n')).map((a) => a.texto),
    ).toEqual([expect.stringContaining('termina en el visto bueno del portón')])
    expect(
      deRuta(
        archivos('# UX\n\n## Ruta\n- [x] Los flujos\n- [ ] El visto bueno del portón (Q-15, chico, sola)\n'),
      ).map((a) => a.texto),
    ).toEqual(['el visto bueno del portón es del usuario: nunca va `sola`'])
    expect(
      deRuta(archivos('# UX\n\n## Ruta\n- [ ] Los flujos (mediano)\n- [ ] El visto bueno del portón\n')).map(
        (a) => a.texto,
      ),
    ).toEqual([expect.stringContaining('«Los flujos» es lo que sigue, no va `sola`')])
    expect(
      deRuta(
        archivos(
          '# UX\n\n## Ruta\n- [ ] Los flujos (Q-99, mediano, sola)\n- [ ] El visto bueno del portón\n',
        ),
      ).map((a) => a.texto),
    ).toEqual(['Q-99 no está en «Preguntas abiertas» ni en `respuestas/`'])
  })

  it('un hito `hecho` con su visto bueno sin responder', () => {
    const filas = FILAS_4.replace('| 4 | UX | en curso |', '| 4 | UX | hecho |').replace(
      '| 5 | Arquitectura técnica | pendiente |',
      '| 5 | Arquitectura técnica | en curso |',
    )
    const ux = '# UX\n\n## Ruta\n- [x] Los flujos\n- [ ] El visto bueno del portón (Q-15)\n'
    expect(
      deRuta(archivos(ux, undefined, general(filas, '5 — Arquitectura técnica — en curso'))).map(
        (a) => a.texto,
      ),
    ).toEqual([
      'el hito 4 está `hecho` y su visto bueno (Q-15) no tiene respuesta: el hito pasa a `hecho` recién cuando el usuario lo aprueba',
    ])
  })

  it('un frente que se adelanta al proyecto', () => {
    const tablero = {
      ruta: 'docs/modulos/tablero/estado.md',
      texto:
        '# Estado del módulo: Tablero\n\n**Toca:** `src/tablero/`\n\n## Progreso\n| Paso | Estado | Documento |\n|---|---|---|\n| 5. Diseño técnico | en curso | — |\n\n' +
        '## Ruta\n- [ ] El diseño técnico (mediano, sola)\n- [ ] Construir el tablero (grande, sola)\n',
    }
    const estado = general(
      FILAS_4,
      '4 — UX — en curso',
      '| Tablero (`modulos/tablero/estado.md`) | sección | 5 | en curso |',
    )
    expect(deRuta(archivos(UX, undefined, estado, [tablero])).map((a) => a.texto)).toEqual([
      expect.stringContaining('el frente está en «5. Diseño técnico» y el proyecto en el hito 4'),
      expect.stringContaining('«Construir el tablero» construye y el proyecto está en el hito 4'),
    ])
  })
})
