// E-124 (T-339): qué espera un paso `depende`. La lista de lo que se podría repartir y el control de formatos leen los
// mismos documentos, de verdad en una carpeta temporal, y tienen que decir lo mismo de cada paso: el control pide sacar
// el `depende` cuando la lista dice que lo que esperaba ya no lo frena, y nunca si todavía queda algo.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { leerArchivosControl } from '../src/main/app/control'
import { Documentos } from '../src/main/app/documentos'
import { pasosMirados } from '../src/main/app/mapa'
import { leerPreguntasAbiertas } from '../src/main/app/proyectos'
import { correrControl } from '../src/main/core/control'

let dir: string
beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'iridium-e124-'))
})
afterEach(() => rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 }))

async function escribir(ruta: string, texto: string) {
  await mkdir(dirname(join(dir, ruta)), { recursive: true })
  await writeFile(join(dir, ruta), texto)
}

const TRABAJO = `# Trabajo

## T-7 — El plano del puente
Estado: hecho · Fecha: 2026-12-01

## T-8 — Guardar partidas
Estado: pendiente · Fecha: 2026-12-01

## T-9 — La cueva vieja
Estado: descartado · Fecha: 2026-12-01

## T-10 — Las luces
Estado: hecho · Fecha: 2026-12-01
`

/** Un proyecto con dos frentes: Mapa, con estos pasos, y Armas, con iteraciones hechas, a medias y por hacer. */
async function mirar(pasos: string[], hito = '6 — UI — en curso') {
  await escribir('docs/README.md', '# Docs\n\n**Framework:** 2026-11-17\n')
  await escribir('docs/trabajo.md', TRABAJO)
  await escribir('docs/respuestas/Q-5.md', '# Q-5 — ¿Va?\n\nSí.\n\n> Procesada el 2026-12-02 → D-1\n')
  await escribir('docs/respuestas/Q-6.md', '# Q-6 — ¿Cuál?\n\nEl azul.\n')
  await escribir(
    'docs/estado.md',
    `# Estado\n\n## Hito actual\n${hito}\n\n## Módulos\n| Frente | Tipo | Paso | Estado |\n|---|---|---|---|\n` +
      '| Mapa (`modulos/mapa/estado.md`) | sección | 4 | en curso |\n| Armas (`modulos/armas/estado.md`) | sección | 4 | en curso |\n\n' +
      '## Preguntas abiertas\n- **Q-4 — ¿Color?**\n  Tipo: consulta\n- **Q-6 — ¿Cuál?**\n  Tipo: consulta\n',
  )
  await escribir(
    'docs/modulos/armas/estado.md',
    '# Estado del módulo: Armas\n\n## Ruta\n- [x] El cargador (AR-I1, chico, sola)\n- [x] La mira, por dentro (AR-I2)\n' +
      '- [ ] La mira, lo que se ve (AR-I2, chico, sola)\n- [ ] El arco (AR-I3, chico, sola)\n- [-] La honda (AR-I4)\n' +
      '- [x] Preparar lo que usa AR-I3 (chico)\n- [x] Diseñar lo que hace falta antes de AR-I8\n- [x] Pensar AR-I10\n\n' +
      '## Iteraciones\n| ID | Objetivo | Estado |\n|---|---|---|\n| AR-I7 | La soga | hecho |\n| AR-I8 | El escudo | pendiente |\n',
  )
  await escribir(
    'docs/modulos/mapa/estado.md',
    `# Estado del módulo: Mapa\n\n## Ruta\n- [x] El cielo del juego (MA-I1)\n${pasos.map((p) => `- [ ] ${p}`).join('\n')}\n`,
  )
  const d = await new Documentos().de(dir)
  const lista = pasosMirados(d, await leerPreguntasAbiertas(dir), { ruta: dir, nombre: 'Alfa' })
  const avisos = correrControl(await leerArchivosControl(dir))
  return pasos.map((_, i) => {
    const documento = 'docs/modulos/mapa/estado.md'
    const linea = i + 5
    const m = lista.find((x) => x.documento === documento && x.paso.linea === linea)
    return {
      motivo: m?.motivo,
      nombre: m?.paso.texto,
      detalle: m?.detalle ?? '',
      suelta: avisos
        .filter(
          (a) => a.archivo === documento && a.linea === linea && a.texto.includes('sácale el `depende`'),
        )
        .map((a) => a.texto),
    }
  })
}

/** Lo que dice que espera, qué contesta la lista y un pedazo de lo que cuenta. */
type Caso = [paso: string, motivo: 'depende' | 'sin-saber' | 'ya-paso', cuenta: string]

const CASOS: Record<string, Caso[]> = {
  'dos o tres cosas': [
    ['(chico, depende; después de T-7 con listas)', 'sin-saber', 'listas'],
    ['(chico, depende; después del plano y del puente, T-7)', 'sin-saber', 'del puente'],
    ['(chico, depende; después de T-7 y T-8, con música o sin ella)', 'depende', 'T-8'],
    ['(chico, depende; después de T-7 y cuando esté la lista)', 'sin-saber', 'la lista'],
    ['(chico, depende; después de T-7 y de la lista de espera)', 'sin-saber', 'la lista de espera'],
    ['(chico, depende; después de T-7 y del cierre)', 'sin-saber', 'del cierre'],
    ['(chico, depende; después de T-7, el puente)', 'sin-saber', 'el puente'],
    ['(chico, depende; después de T-7 y cuando termine)', 'sin-saber', 'termine'],
    ['(chico, depende; después de T-7 y también de T-10)', 'ya-paso', 'T-10'],
    ['(chico, depende; primero T-7, después T-10)', 'ya-paso', 'T-10'],
    ['(chico, depende; después de los dos: T-7 y T-10)', 'ya-paso', 'T-10'],
    ['(chico, depende; después de T-7 y T-10)', 'ya-paso', 'T-7 «El plano del puente» (ya hecho) y T-10'],
    ['(chico, depende; después de T-7 y T-8)', 'depende', '(ya hecho) y T-8 «Guardar partidas»'],
    ['(chico, depende; después de T-7, T-10 y T-8)', 'depende', 'T-8 «Guardar partidas»'],
    ['(chico, depende; después de T-7, T-10 y AR-I1)', 'ya-paso', 'AR-I1 «El cargador» (ya hecha)'],
    [
      '(chico, depende; después de T-7 y cuando lleguen los sonidos)',
      'sin-saber',
      'cuando lleguen los sonidos',
    ],
    ['(chico, depende; cuando lleguen los sonidos, T-7)', 'sin-saber', 'cuando lleguen los sonidos'],
    ['(chico, depende; después de T-7, con los sonidos del estudio)', 'sin-saber', 'los sonidos del estudio'],
    ['(chico, depende; de T-7 a T-10)', 'depende', 'T-8 «Guardar partidas»'],
    ['(chico, depende; cuando termine el proyecto y T-7)', 'sin-saber', 'cuando termine el proyecto'],
  ],
  'una de las dos alcanza': [
    ['(chico, depende; después de T-7 o T-8)', 'ya-paso', '(ya hecho) o T-8'],
    ['(chico, depende; después de T-8 o AR-I3)', 'depende', 'T-8'],
    ['(chico, depende; después de T-7, cuando lleguen los sonidos o la música)', 'sin-saber', 'la música'],
    ['(chico, depende; cuando lleguen los sonidos o la música de T-7)', 'sin-saber', 'la música de T-7'],
  ],
  'una iteración de otro frente': [
    ['(chico, depende; después de AR-I1, de Armas)', 'ya-paso', '(ya hecha)'],
    ['(chico, depende; cuando esté el cargador de Armas, AR-I1)', 'ya-paso', '(ya hecha)'],
    ['(chico, depende; cuando Armas termine AR-I1)', 'ya-paso', '(ya hecha)'],
    ['(chico, depende; cuando el frente Armas termine AR-I1)', 'ya-paso', '(ya hecha)'],
    ['(chico, depende; cuando estén las armas y AR-I1)', 'sin-saber', 'las armas'],
    ['(chico, depende; cuando esté AR-I7)', 'ya-paso', 'AR-I7 «La soga» (ya hecha)'],
    ['(chico, depende; cuando esté AR-I8)', 'depende', 'AR-I8 «El escudo»'],
    ['(chico, depende; cuando esté AR-I10)', 'sin-saber', '(la nombra un paso hecho)'],
    ['(chico, depende; cuando esté AR-I1)', 'ya-paso', 'AR-I1 «El cargador» (ya hecha)'],
    ['(chico, depende; cuando esté AR-I1 de Armas)', 'ya-paso', 'AR-I1'],
    ['(chico, depende; cuando esté AR-I2)', 'depende', '(hecha solo en parte)'],
    ['(chico, depende; cuando esté AR-I3)', 'depende', 'AR-I3 «El arco»'],
    ['(chico, depende; cuando esté AR-I4)', 'ya-paso', 'AR-I4 «La honda» (se descartó)'],
    ['(chico, depende; cuando esté el cielo, MA-I1)', 'ya-paso', 'MA-I1'],
    ['(chico, depende; cuando esté AR-I9)', 'depende', 'cuando esté AR-I9'],
  ],
  'dicho antes de la marca': [
    [' después de T-8 (chico, depende)', 'depende', 'T-8'],
    ['. Después de T-8 (chico, depende)', 'depende', 'T-8'],
    [', con T-8 hecho (chico, depende)', 'depende', 'T-8'],
    [', si llega T-8 (chico, depende; después de T-7)', 'depende', 'T-8'],
    [' cuando lleguen los sonidos (chico, depende; después de T-7)', 'sin-saber', 'T-7'],
    [', tras cada partida (chico, depende; después de T-8)', 'depende', 'después de T-8'],
    [', después de T-8 (chico, depende)', 'depende', 'después de T-8'],
    [' (después de T-8) (chico, depende)', 'depende', 'después de T-8'],
    [', cuando lleguen los sonidos (chico, depende; después de T-7)', 'sin-saber', 'T-7'],
    ['(después de T-8, chico, depende)', 'depende', 'después de T-8'],
    ['(después de T-7, chico, depende)', 'ya-paso', 'después de T-7'],
    ['(después de T-7, T-8, chico, depende)', 'depende', 'T-8 «Guardar partidas»'],
    [
      '(cuando lleguen los sonidos, chico, depende; después de T-7)',
      'sin-saber',
      'cuando lleguen los sonidos',
    ],
    ['(después de T-8, depende; T-7)', 'depende', 'después de T-8'],
    ['(T-10, chico, depende)', 'depende', ''],
    ['(T-7 y T-10, chico, depende)', 'depende', ''],
  ],
  'algo descartado, dicho con su título o en palabras': [
    ['(chico, depende; una vez terminado T-7)', 'ya-paso', 'T-7'],
    ['(chico, depende; cuando T-7 esté cerrado)', 'ya-paso', 'T-7'],
    ['(chico, depende; apenas esté T-7)', 'ya-paso', 'T-7'],
    ['(chico, depende; con T-7 hecho)', 'ya-paso', 'T-7'],
    ['(chico, depende; cuando esté aprobado T-7)', 'ya-paso', 'T-7'],
    ['(chico, depende; cuando respondas Q-5)', 'ya-paso', '(ya respondida)'],
    ['(chico, depende; con tu respuesta a Q-5)', 'ya-paso', '(ya respondida)'],
    ['(chico, depende; después de T-9)', 'ya-paso', '(se descartó)'],
    ['(chico, depende; después de T-9 y T-8)', 'depende', 'T-8'],
    ['(chico, depende; después del plano del puente, T-7)', 'ya-paso', 'T-7'],
    [
      '(chico, depende; después de T-7 «El plano del puente»)',
      'ya-paso',
      'después de T-7 «El plano del puente» (ya',
    ],
    ['(chico, depende; cuando haya un juego)', 'depende', 'cuando haya un juego'],
    ['(chico, depende de T-7)', 'ya-paso', 'T-7'],
    ['(chico, depende)', 'depende', ''],
  ],
  'un hito': [
    ['(chico, depende; cuando el proyecto llegue al hito 6 y termine T-7)', 'ya-paso', '(ya llegó)'],
    [
      '(chico, depende; cuando el proyecto llegue al hito 6 y esté la lista)',
      'sin-saber',
      'hito 6 (ya llegó)',
    ],
    ['(chico, depende; desde el hito 6)', 'ya-paso', '(ya llegó)'],
    ['(chico, depende; cuando el proyecto esté en el hito 6)', 'ya-paso', '(ya llegó)'],
    ['(chico, depende; cuando el juego llegue al hito 6)', 'ya-paso', '(ya llegó)'],
    ['(chico, depende; cuando lleguemos al hito 6)', 'ya-paso', '(ya llegó)'],
    ['(chico, depende; cuando se apruebe el hito 5)', 'ya-paso', '(ya terminó)'],
    ['(chico, depende; cuando el proyecto llegue al hito 6)', 'ya-paso', 'hito 6 (ya llegó)'],
    ['(chico, depende; cuando el proyecto llegue al hito 8)', 'depende', 'hito 8'],
    ['(chico, depende; después del hito 6)', 'depende', 'hito 6'],
    ['(chico, depende; cuando el hito 6 esté terminado)', 'depende', 'hito 6'],
    ['(chico, depende; después del hito 5)', 'ya-paso', 'hito 5 (ya terminó)'],
    ['(chico, depende; cuando estén los hitos 5 y 6)', 'depende', 'hitos 5 y 6'],
    ['(chico, depende; después de T-7 y cuando llegue al hito 6)', 'ya-paso', '(ya llegó)'],
    ['(chico, depende; después de T-8 y cuando llegue al hito 6)', 'depende', 'T-8'],
  ],
}

describe('la lista y el control dicen lo mismo de lo que espera un paso', () => {
  for (const [grupo, casos] of Object.entries(CASOS))
    it(grupo, async () => {
      const r = await mirar(casos.map(([p], i) => `Paso ${i}${p.startsWith('(') ? ' ' : ''}${p}`))
      casos.forEach(([paso, motivo, cuenta], i) => {
        expect.soft([paso, r[i]?.motivo], paso).toEqual([paso, motivo])
        expect.soft(r[i]?.detalle, paso).toContain(cuenta)
        expect.soft(r[i]?.suelta.length, `el control, en ${paso}`).toBe(motivo === 'ya-paso' ? 1 : 0)
      })
    })

  it('con una pregunta al lado, espera la pregunta hasta que esté procesada', async () => {
    const r = await mirar([
      'Uno (chico, depende; después de T-7 y Q-4)',
      'Dos (Q-4, chico, depende; después de T-7)',
      'Tres (chico, depende; después de T-7 y Q-6)',
      'Cuatro (chico, depende; después de T-7 y Q-5)',
      'Cinco (chico, depende; después de Q-5)',
    ])
    expect(r.map((x) => [x.motivo, x.suelta.length])).toEqual([
      ['pregunta', 0],
      ['pregunta', 0],
      ['respuesta', 0],
      ['ya-paso', 1],
      ['ya-paso', 1],
    ])
  })

  it('construir espera al hito 7 aunque lo que nombra ya esté', async () => {
    const [antes] = await mirar(['Construir el puente (chico, depende; después de T-7)'])
    expect([antes?.motivo, antes?.suelta.length]).toEqual(['hito', 0])
    const [despues] = await mirar(
      ['Construir el puente (chico, depende; después de T-7)'],
      '10 — Operación — en curso',
    )
    expect([despues?.motivo, despues?.suelta.length]).toEqual(['ya-paso', 1])
  })

  it('el nombre del paso queda entero, salvo el final suelto de lo que espera', async () => {
    const r = await mirar([
      'Un sonido, tras cada partida (chico, depende; después de T-8)',
      'La torre, después de T-8 (chico, depende)',
      'El muelle cuando lleguen los sonidos (chico, depende; después de T-7)',
    ])
    expect(r.map((x) => x.nombre)).toEqual([
      'Un sonido, tras cada partida',
      'La torre',
      'El muelle cuando lleguen los sonidos',
    ])
  })

  it('«después del hito 6» se cumple cuando el hito 6 está hecho', async () => {
    const pasos = ['Uno (chico, depende; después del hito 6)', 'Dos (chico, depende; después del hito 7)']
    const r = await mirar(pasos, '6 — UI — hecho')
    expect(r.map((x) => [x.motivo, x.suelta.length])).toEqual([
      ['ya-paso', 1],
      ['depende', 0],
    ])
  })

  it('el control dice cómo quedó lo que esperaba', async () => {
    const r = await mirar(['Uno (chico, depende; después de T-7)', 'Dos (chico, depende; después de T-9)'])
    expect(r[0]?.suelta[0]).toContain('pero lo que espera (T-7) ya está hecho: sácale')
    expect(r[1]?.suelta[0]).toContain('pero ya no espera nada (T-9 se descartó): sácale')
    expect(r[1]?.suelta[0]).toContain('si sin eso ya no tiene sentido, descártalo')
  })
})
