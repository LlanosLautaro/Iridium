// TP-I5 (frente Tipos de proyecto, T-154, D-403, D-406; `modulos/tipos/juego.md`): el juego, sin hitos, solo con sus
// frentes. Lo que muestra Frentes en la PC y en el celular, lo que el control no le pide, lo que toma el avance solo, lo
// que se crea y la novedad para los que ya existen.
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { HITOS, NUCLEO, tarjetasDeFrentes } from '../src/compartido/frentes'
import {
  avisoAlCambiarTipo,
  DATOS_TIPO,
  pedidoAlCambiarTipo,
  type TipoProyecto,
} from '../src/compartido/tipos-proyecto'
import { frentesCelular } from '../src/main/app/celular'
import { controlarProyecto } from '../src/main/app/control'
import { crearProyecto } from '../src/main/app/creacion'
import { Documentos } from '../src/main/app/documentos'
import { mapaDe, pasosSolos, revisionDe } from '../src/main/app/mapa'
import { leerPreguntasAbiertas, listarProyectos } from '../src/main/app/proyectos'
import { leerNovedades, novedadesDelProyecto } from '../src/main/core/novedades-framework'

const MARCO = join(import.meta.dirname, '..', 'recursos', 'plugins', 'iridium', 'skills', 'iridium')
const NOVEDAD = 'Un juego se trabaja por frentes, sin hitos'

let raiz: string
let dir: string
const escribir = async (rel: string, texto: string) => {
  await mkdir(join(dir, rel, '..'), { recursive: true })
  await writeFile(join(dir, rel), texto)
}
const ponerTipo = (tipo: TipoProyecto) =>
  escribir(
    '.proyecto.json',
    JSON.stringify({ version: 1, estado: 'en-uso', descripcion: 'd', ...(tipo === 'app' ? {} : { tipo }) }),
  )
const HITO = `## Hito actual
4 — UX — en curso

## Progreso de hitos
| # | Hito | Estado | Documento |
|---|---|---|---|
| 4 | UX | en curso | \`04-ux.md\` |

`
const estado = (o: { hito?: boolean; filas?: string; preguntas?: string } = {}) =>
  `# Estado

**Última actualización:** 2026-12-24

${o.hito ? HITO : ''}## Módulos
| Frente | Estado |
|---|---|
${o.filas ?? ''}
## En qué estamos ahora
Algo.

## Preguntas abiertas
${o.preguntas ?? '(ninguna)'}

## Próximo paso
Seguir.
`
const frente = (nombre: string, ruta: string) =>
  `# Estado del módulo: ${nombre}

**Última actualización:** 2026-12-24
**Toca:** nada fuera de su carpeta

## Ruta
${ruta}

## Próximo paso
Seguir.
`
const FILAS = `| Clima (\`modulos/clima/estado.md\`) | en curso |
| Sonido (\`modulos/sonido/estado.md\`) | hecho |
| Luz (\`modulos/luz/estado.md\`) | hecho |
| Pantallas | pendiente |
`
const PREGUNTA = '- **Q-1 — ¿Cómo se llama el juego?**\n  Tipo: consulta'
const conFrentes = async (o: { hito?: boolean; preguntas?: string } = {}) => {
  await escribir('docs/README.md', '# D\n\n**Framework:** 2026-12-24\n')
  await escribir('docs/estado.md', estado({ filas: FILAS, ...o }))
  await escribir('docs/trabajo.md', '# Trabajo\n')
  await escribir(
    'docs/modulos/clima/estado.md',
    frente('Clima', '- [x] Niebla\n- [ ] Tres lluvias (mediano, sola)'),
  )
  await escribir(
    'docs/modulos/sonido/estado.md',
    frente('Sonido', '- [x] Pisadas\n- [ ] La noche (chico, sola)'),
  )
  await escribir('docs/modulos/luz/estado.md', frente('Luz', '- [x] La linterna'))
}
const opciones = { avance: () => ({ avance: null, motivo: null }), trabajando: new Set<string>() }
const mapa = async (tipo: TipoProyecto) => {
  const m = mapaDe(await new Documentos().de(dir), await leerPreguntasAbiertas(dir), tipo)
  if (m.tipo !== 'mapa') throw new Error('sin mapa')
  return m
}
const avisos = async () => ((await controlarProyecto(dir)) ?? []).map((a) => a.texto).join('\n')

beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-tp5-'))
  dir = join(raiz, 'Alfa')
  await mkdir(dir)
})
afterEach(async () => {
  await rm(raiz, { recursive: true, force: true })
})

describe('cambiar de tipo', () => {
  it('desde un tipo con hitos dice que se dejan de mostrar; entre juego y espacio, no nombra ninguno', () => {
    expect(avisoAlCambiarTipo('Alfa', 'juego', 0)).toBe(
      'Alfa ahora es un juego: deja de mostrar los hitos. Sus documentos quedan como están.',
    )
    expect(avisoAlCambiarTipo('Alfa', 'juego', null, 'espacio')).toBe(
      'Alfa ahora es un juego. Sus documentos quedan como están.',
    )
    expect(avisoAlCambiarTipo('Alfa', 'espacio', null, 'juego')).toBe(
      'Alfa ahora es un espacio. Sus documentos quedan como están.',
    )
    expect(avisoAlCambiarTipo('Alfa', 'app', null, 'juego')).toBe(
      'Alfa ahora es una app: vuelve a tener hitos.',
    )
    expect(avisoAlCambiarTipo('Alfa', 'juego', null, 'juego')).toBeNull()
  })

  it('el pedido nombra la sección del framework y habla de los hitos solo si los había', () => {
    const deApp = pedidoAlCambiarTipo('Alfa', 'juego')
    expect(deApp).toContain('al formato de un juego')
    expect(deApp).toContain('› Un juego')
    expect(deApp).toContain('Hito actual')
    expect(pedidoAlCambiarTipo('Alfa', 'juego', 'espacio')).not.toMatch(/Hito actual/)
    expect(pedidoAlCambiarTipo('Alfa', 'app', 'juego')).toContain('pasó de juego a app: revisa')
    expect(DATOS_TIPO.juego.explicacion).not.toMatch(/hito/i)
  })
})

describe('Frentes de un juego', () => {
  it('muestra solo los frentes aunque estado.md tenga hitos; al volver a app, reaparecen', async () => {
    await conFrentes({ hito: true })
    await escribir('docs/04-ux.md', '# UX\n\n## Ruta\n- [ ] Los flujos (chico, sola)\n')
    const mirar = async (tipo: TipoProyecto) => {
      await ponerTipo(tipo)
      const d = await new Documentos().de(dir)
      const q = await leerPreguntasAbiertas(dir)
      const p = { ruta: dir, nombre: 'Alfa' }
      const lista = await listarProyectos(raiz)
      return {
        mapa: await mapa(tipo),
        solos: pasosSolos(d, q, p, tipo).map((x) => x.texto),
        revision: revisionDe(d, p, q, Date.now(), tipo),
        avisos: await avisos(),
        tarjeta: lista.tipo === 'lista' ? lista.proyectos[0] : undefined,
      }
    }
    const j = await mirar('juego')
    expect(j.mapa).toMatchObject({ hito: null, hitos: null, documento: null, juego: true })
    expect(j.mapa).not.toHaveProperty('espacio')
    expect(tarjetasDeFrentes(j.mapa, opciones).map((t) => [t.nombre, t.grupo])).toEqual([
      ['Clima', 'activos'],
      ['Sonido', 'activos'],
      ['Pantallas', 'empezar'],
      ['Luz', 'archivados'],
    ])
    // Cada frente ofrece lo suyo al avance solo; nada del hito.
    expect(j.solos).toEqual(['Tres lluvias', 'La noche'])
    expect(j.revision.hitoSinRuta).toBeNull()
    expect(j.avisos).toBe('')
    expect(j.tarjeta?.hito).toMatchObject({ numero: null, nombre: null })

    const a = await mirar('app')
    expect(a.mapa).toMatchObject({ hito: { numero: 4 } })
    expect(a.mapa).not.toHaveProperty('juego')
    expect(tarjetasDeFrentes(a.mapa, opciones)[0]?.clave).toBe(HITOS)
    expect(a.solos).toContain('Los flujos (hito 4)')
    expect(a.avisos).toContain('visto bueno')
  })

  it('uno hecho que vuelve a tener algo por hacer está En curso; en una app sigue En uso', async () => {
    await conFrentes()
    const de = async (tipo: TipoProyecto) =>
      Object.fromEntries(frentesCelular(await mapa(tipo), opciones).frentes.map((f) => [f.nombre, f.estado]))
    expect(await de('juego')).toEqual({
      Clima: 'En curso',
      Sonido: 'En curso',
      Pantallas: 'Por empezar',
      Luz: 'Archivado',
    })
    expect((await de('app')).Sonido).toBe('En uso')
  })

  it('el Núcleo aparece solo con algo suelto, también sin ningún frente', async () => {
    const claves = async (tipo: TipoProyecto) =>
      tarjetasDeFrentes(await mapa(tipo), opciones).map((t) => t.clave)
    await escribir('docs/estado.md', estado())
    expect(await claves('juego')).toEqual([])
    expect(frentesCelular(await mapa('juego'), opciones).frentes).toEqual([])
    await escribir('docs/estado.md', estado({ preguntas: PREGUNTA }))
    expect(await claves('juego')).toEqual([NUCLEO])
    // En el celular no hay otro lugar donde decirlo: lo dice el Núcleo, en la lista y al abrirlo.
    const [nucleo] = frentesCelular(await mapa('juego'), opciones).frentes
    expect(nucleo?.detalle).toBe('Todavía no hay frentes')
    expect(nucleo?.nota).toContain('ella abre un frente por cada parte')
    expect(nucleo?.teEsperan).toHaveLength(1)
    // En una app sin frentes, el camino son los hitos: el Núcleo no aparece.
    expect(await claves('app')).toEqual([HITOS])
    await escribir('docs/estado.md', estado())
    await escribir('docs/trabajo.md', '# Trabajo\n\n## T-1 — Elegir el nombre\nEstado: pendiente\n')
    expect(await claves('juego')).toEqual([NUCLEO])
    await conFrentes()
    await escribir('docs/trabajo.md', '# Trabajo\n\n## T-1 — Elegir el nombre\nEstado: pendiente\n')
    const conNucleo = frentesCelular(await mapa('juego'), opciones).frentes.find((f) => f.clave === NUCLEO)
    expect(conNucleo?.detalle).toBe('Elegir el nombre')
    await escribir('docs/trabajo.md', '# Trabajo\n')
    expect(await claves('juego')).not.toContain(NUCLEO)
  })
})

describe('crear un juego', () => {
  it('nace en idea, sin hitos ni perfil, y el control no marca nada', async () => {
    const r = await crearProyecto(raiz, 'Beta', join(MARCO, 'plantillas'), new Date(2026, 11, 24), 'juego')
    if (!r.ok) throw new Error(r.mensaje)
    const leer = (rel: string) => readFile(join(r.ruta, rel), 'utf8')
    expect(JSON.parse(await leer('.proyecto.json'))).toMatchObject({ estado: 'idea', tipo: 'juego' })
    await expect(leer('docs/perfil-proyecto.md')).rejects.toThrow()
    const texto = await leer('docs/estado.md')
    expect(texto).not.toMatch(/[Hh]ito|AAAA|\[nombre\]|^\[/m)
    expect(texto).toContain('**Juego:** Beta')
    expect(texto).toContain('abrir los primeros frentes')
    expect(await leer('docs/README.md')).toContain('**Framework:** 2026-12-24')
    expect(await leer('AGENTS.md')).toContain('› Un juego')
    expect(await leer('AGENTS.md')).not.toContain('Guardar en la raíz')
    expect(await controlarProyecto(r.ruta)).toEqual([])
    // Recién creado, ya está al día: la novedad no le toca.
    const todas = leerNovedades(await readFile(join(MARCO, 'novedades.md'), 'utf8')).novedades
    const novedades = todas.filter((n) => n.fecha <= '2026-12-24')
    expect(
      novedadesDelProyecto(novedades, '2026-12-24', (a) => existsSync(join(r.ruta, a)), null, 'juego'),
    ).toEqual([])
  })

  it('la plantilla de un frente pasa el control', async () => {
    await ponerTipo('juego')
    await escribir('docs/README.md', '# D\n\n**Framework:** 2026-12-24\n')
    await escribir('docs/estado.md', estado({ filas: '| Clima (`modulos/clima/estado.md`) | en curso |\n' }))
    await escribir('docs/trabajo.md', '# Trabajo\n')
    const plantilla = await readFile(join(MARCO, 'plantillas', 'juego', 'frente.md'), 'utf8')
    await escribir(
      'docs/modulos/clima/estado.md',
      plantilla
        .replace('[nombre]', 'Clima')
        .replaceAll('AAAA-MM-DD', '2026-12-24')
        .replace(/^\*\*Toca:\*\*.*$/m, '**Toca:** nada fuera de su carpeta')
        .replace(/^- \[ \] \[El primer.*$/m, '- [ ] Tres lluvias (mediano, sola)')
        .replace(/^- \[ \] \[El siguiente\]$/m, ''),
    )
    expect(await avisos()).toBe('')
    expect((await mapa('juego')).frentes[0]).toMatchObject({ nombre: 'Clima', sinRuta: false, error: null })
  })

  it('un «En qué estamos ahora» largo manda lo anterior a su frente, no al documento del hito', async () => {
    await ponerTipo('juego')
    await escribir('docs/README.md', '# D\n\n**Framework:** 2026-12-24\n')
    await escribir('docs/estado.md', estado().replace('Algo.', 'uno\ndos\ntres\ncuatro\ncinco\nseis'))
    expect(await avisos()).toContain('del frente que lo hizo')
  })
})

describe('el framework', () => {
  it('explica el juego y la novedad les toca solo a los juegos; las de hitos ya no', async () => {
    expect(await readFile(join(MARCO, 'SKILL.md'), 'utf8')).toContain('`referencias/juego.md`')
    expect(await readFile(join(MARCO, 'referencias', 'juego.md'), 'utf8')).toMatch(/^# Un juego/m)
    const { novedades, problemas } = leerNovedades(await readFile(join(MARCO, 'novedades.md'), 'utf8'))
    expect(problemas).toEqual([])
    const de = (t: TipoProyecto) =>
      novedadesDelProyecto(novedades, null, () => true, null, t).map((n) => n.titulo)
    expect(de('juego')).toContain(NOVEDAD)
    expect(de('juego').some((n) => /hitos? tienen|hito 4/.test(n))).toBe(false)
    expect(de('juego').some((n) => /evaluador saca/.test(n))).toBe(true)
    for (const t of ['app', 'herramienta', 'espacio'] as const) expect(de(t)).not.toContain(NOVEDAD)
  })
})
