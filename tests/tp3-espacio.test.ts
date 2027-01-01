// TP-I3 (frente Tipos de proyecto, T-278, D-395; `modulos/tipos/sin-hitos.md`): el espacio, un proyecto sin hitos. Lo
// que muestra en su lugar, lo que el control no le pide, lo que toma el avance solo y las novedades por tipo.
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { TRABAJO, tarjetasDeFrentes } from '../src/compartido/frentes'
import { avisoAlCambiarTipo, pedidoAlCambiarTipo, tipoDeFicha } from '../src/compartido/tipos-proyecto'
import { detalleDeTarjeta, frentesCelular } from '../src/main/app/celular'
import { controlarProyecto } from '../src/main/app/control'
import { crearProyecto } from '../src/main/app/creacion'
import { Documentos } from '../src/main/app/documentos'
import { mapaDe, pasosSolos, revisionDe } from '../src/main/app/mapa'
import { leerPreguntasAbiertas, listarProyectos } from '../src/main/app/proyectos'
import { trabajoDelEspacio } from '../src/main/core/espacio'
import { leerNovedades, novedadesDelProyecto } from '../src/main/core/novedades-framework'
import { leerTrabajo } from '../src/main/core/trabajo'

const MARCO = join(import.meta.dirname, '..', 'recursos', 'plugins', 'iridium', 'skills', 'iridium')

const TRABAJOS = `# Trabajo

## T-1 — Ordenar las descargas
Estado: hecho · Fecha: 2026-11-20
Hecho el 2026-11-28: 4 GB menos.

## T-2 — Sin día
Estado: hecho

## T-3 — Limpiar el disco
Estado: hecho
Hecho el 2026-12-12: 20 GB menos.

## T-4 — Medir las carpetas
Estado: en curso

## T-5 — Revisar el arranque
Estado: pendiente · Tamaño: chico, sola

## T-6 — Pasar los videos
Estado: pendiente · Frente: Copias

## T-7 — Una idea
Estado: nueva · Idea: usuario

## T-8 — Pausado
Estado: en pausa
`

/** Un espacio que antes fue una app: su `estado.md` todavía nombra un hito en curso, con su ruta. */
const ESTADO_VIEJO = `# Estado

**Última actualización:** 2026-12-23

## Hito actual
4 — UX — en curso

## Progreso de hitos
| # | Hito | Estado | Documento |
|---|---|---|---|
| 4 | UX | en curso | \`04-ux.md\` |

## En qué estamos ahora
Algo.

## Preguntas abiertas
(ninguna)

## Próximo paso
Seguir.
`

let raiz: string
let dir: string
const escribir = async (rel: string, texto: string) => {
  await mkdir(join(dir, rel, '..'), { recursive: true })
  await writeFile(join(dir, rel), texto)
}
const ficha = (tipo?: string) =>
  JSON.stringify({ version: 1, estado: 'en-uso', descripcion: 'd', ...(tipo ? { tipo } : {}) })
beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-tp3-'))
  dir = join(raiz, 'Alfa')
  await mkdir(dir)
})
afterEach(async () => {
  await rm(raiz, { recursive: true, force: true })
})

describe('el trabajo de un espacio', () => {
  it('separa lo de ahora, lo que falta y lo hecho, lo último primero; sin las ideas ni lo pausado', () => {
    const t = trabajoDelEspacio(leerTrabajo(TRABAJOS).items)
    expect(t.ahora.map((x) => x.codigo)).toEqual(['T-4'])
    expect(t.porHacer.map((x) => [x.codigo, x.tamano, x.sola, x.frente])).toEqual([
      ['T-5', 'chico', true, null],
      ['T-6', null, false, 'Copias'],
    ])
    expect(t.hecho.map((x) => [x.codigo, x.hechoEl])).toEqual([
      ['T-3', '2026-12-12'],
      ['T-1', '2026-11-28'],
      ['T-2', null],
    ])
  })
})

describe('cambiar de tipo', () => {
  it('a espacio y desde espacio avisa siempre; entre los demás, como antes', () => {
    expect(avisoAlCambiarTipo('Alfa', 'espacio', 0)).toContain('Alfa ahora es un espacio')
    expect(avisoAlCambiarTipo('Alfa', 'app', null, 'espacio')).toBe(
      'Alfa ahora es una app: vuelve a tener hitos.',
    )
    expect(avisoAlCambiarTipo('Alfa', 'espacio', null, 'espacio')).toBeNull()
    expect(avisoAlCambiarTipo('Alfa', 'herramienta', 1)).toBeNull()
    expect(pedidoAlCambiarTipo('Alfa', 'espacio')).toContain('› Un espacio')
    expect(pedidoAlCambiarTipo('Alfa', 'herramienta', 'espacio')).toContain(
      'pasó de espacio a herramienta personal',
    )
  })

  it('el tipo se lee del texto de la ficha; rota o sin él, app', () => {
    expect(tipoDeFicha('\uFEFF{"tipo":"espacio"}')).toBe('espacio')
    expect(tipoDeFicha('{')).toBe('app')
    expect(tipoDeFicha('null')).toBe('app')
    expect(tipoDeFicha(null)).toBe('app')
  })
})

describe('las novedades por tipo', () => {
  const texto = (tipos: string) => `## 2026-12-10 — De hitos\n${tipos}\nHaz algo.\n`
  it('`Tipos:` la deja solo a esos proyectos, con `Solo si:` o sin él', () => {
    const { novedades, problemas } = leerNovedades(
      `${texto('Tipos: app · juego')}\n## 2026-12-11 — De todos\nAlgo.\n\n## 2026-12-12 — Con ruta\nSolo si: docs\nTipos: \`espacio\`\nAlgo.\n`,
    )
    expect(problemas).toEqual([])
    const de = (t: 'app' | 'espacio') =>
      novedadesDelProyecto(novedades, null, () => true, null, t).map((n) => n.titulo)
    expect(de('app')).toEqual(['De hitos', 'De todos'])
    expect(de('espacio')).toEqual(['De todos', 'Con ruta'])
  })

  it('un tipo que no existe lo marca el control', () => {
    expect(leerNovedades(texto('Tipos: libro')).problemas.map((p) => p.linea)).toEqual([2])
  })

  it('las de hitos, maquetas y evaluador del framework no le tocan a un espacio', async () => {
    const { novedades, problemas } = leerNovedades(await readFile(join(MARCO, 'novedades.md'), 'utf8'))
    expect(problemas).toEqual([])
    const de = (t: 'app' | 'espacio') =>
      novedadesDelProyecto(novedades, null, () => true, null, t).map((n) => n.titulo)
    // Por su título y no por cuántas son: con el número, cada novedad nueva rompía esta prueba (T-442).
    const ajenas = [
      'Los hitos tienen ruta y los frentes se abren en cualquier hito',
      'La UX se ve en maquetas vivas desde el hito 4',
      'Las pruebas que esperan pasan por el evaluador',
      'El evaluador saca todo lo que una IA puede sacar',
      'La barra de una ventana la comprueba el evaluador',
      'Los guiones de prueba terminan siempre',
      'El evaluador vuelve a mirar solo cuando hace falta',
    ]
    expect(de('app')).toEqual(expect.arrayContaining(ajenas))
    expect(de('espacio').filter((t) => ajenas.includes(t))).toEqual([])
  })
})

describe('con carpetas de verdad', () => {
  it('Nuevo proyecto crea un espacio sin hitos ni perfil, en uso, y el control no marca nada', async () => {
    const r = await crearProyecto(raiz, 'Beta', join(MARCO, 'plantillas'), new Date(2026, 11, 23), 'espacio')
    if (!r.ok) throw new Error(r.mensaje)
    const leer = (rel: string) => readFile(join(r.ruta, rel), 'utf8')
    expect(JSON.parse(await leer('.proyecto.json'))).toMatchObject({ estado: 'en-uso', tipo: 'espacio' })
    await expect(leer('docs/perfil-proyecto.md')).rejects.toThrow()
    const estado = await leer('docs/estado.md')
    expect(estado).not.toMatch(/Hito actual|Progreso de hitos|AAAA|\[nombre\]|^\[/m)
    expect(estado).toContain('**Espacio:** Beta')
    expect(await leer('docs/README.md')).toContain('**Framework:** 2026-12-23')
    expect(await leer('AGENTS.md')).not.toContain('Guardar en la raíz')
    expect(await controlarProyecto(r.ruta)).toEqual([])
  })

  it('un espacio que fue una app no muestra ni revisa los hitos; al volver a app, reaparecen', async () => {
    await escribir('docs/README.md', '# D\n\n**Framework:** 2026-12-23\n')
    await escribir('docs/estado.md', ESTADO_VIEJO)
    await escribir('docs/04-ux.md', '# UX\n\n## Ruta\n- [ ] Los flujos (chico, sola)\n')
    await escribir('docs/trabajo.md', TRABAJOS.replace(' · Frente: Copias', ''))
    const mirar = async (tipo: 'app' | 'espacio') => {
      await writeFile(join(dir, '.proyecto.json'), ficha(tipo === 'app' ? undefined : tipo))
      const d = await new Documentos().de(dir)
      const q = await leerPreguntasAbiertas(dir)
      const p = { ruta: dir, nombre: 'Alfa' }
      const lista = await listarProyectos(raiz)
      if (lista.tipo !== 'lista') throw new Error('sin lista')
      const [tarjeta] = lista.proyectos
      if (!tarjeta) throw new Error('sin tarjeta')
      return {
        mapa: mapaDe(d, q, tipo),
        solos: pasosSolos(d, q, p, tipo).map((x) => x.texto),
        revision: revisionDe(d, p, q, Date.now(), tipo),
        avisos: ((await controlarProyecto(dir)) ?? []).map((a) => a.texto).join('\n'),
        tarjeta,
      }
    }
    const e = await mirar('espacio')
    expect(e.mapa).toMatchObject({ hito: null, hitos: null, documento: null })
    expect(e.solos).toEqual(['Revisar el arranque'])
    expect(e.avisos).toBe('')
    expect(e.tarjeta).toMatchObject({ tipo: 'espacio', hito: { numero: null, nombre: null } })
    expect(detalleDeTarjeta(e.tarjeta)).toBe('en uso · espacio')

    const a = await mirar('app')
    expect(a.mapa).toMatchObject({ hito: { numero: 4 } })
    expect(a.mapa).not.toHaveProperty('espacio')
    expect(a.solos).toContain('Los flujos (hito 4)')
    expect(a.avisos).toContain('visto bueno')
    expect(a.tarjeta.hito?.numero).toBe(4)
  })

  it('con un frente, primero va el trabajo y después el frente; el celular recibe lo mismo', async () => {
    await writeFile(join(dir, '.proyecto.json'), ficha('espacio'))
    await escribir('docs/README.md', '# D\n\n**Framework:** 2026-12-23\n')
    await escribir(
      'docs/estado.md',
      '# E\n\n**Última actualización:** 2026-12-23\n\n## Módulos\n| Frente | Tipo | Paso | Estado |\n|---|---|---|---|\n| Copias (`modulos/copias/estado.md`) | sección | 1 | en curso |\n\n## Preguntas abiertas\n- **Q-1 — ¿Borro la copia vieja?**\n  Tipo: consulta\n\n## Próximo paso\nSeguir.\n',
    )
    await escribir('docs/trabajo.md', TRABAJOS)
    await escribir(
      'docs/modulos/copias/estado.md',
      '# Estado del módulo: Copias\n\n**Última actualización:** 2026-12-23\n**Toca:** nada fuera de su carpeta\n\n## Ruta\n- [ ] Pasar los videos (T-6, mediano, sola)\n\n## Próximo paso\nSeguir.\n',
    )
    const m = mapaDe(await new Documentos().de(dir), await leerPreguntasAbiertas(dir), 'espacio')
    if (m.tipo !== 'mapa') throw new Error('sin mapa')
    const o = { avance: () => ({ avance: null, motivo: null }), trabajando: new Set<string>() }
    const tarjetas = tarjetasDeFrentes(m, o)
    expect(tarjetas.map((t) => [t.clave, t.preguntas])).toEqual([
      [TRABAJO, 1],
      ['copias', 0],
    ])
    expect(tarjetas[0]?.detalle).toBe('Medir las carpetas')
    const [t] = frentesCelular(m, o).frentes
    expect(t?.aprobado.map((x) => x.codigo)).toEqual(['T-4', 'T-5', 'T-6'])
    expect(t?.teEsperan.map((x) => x.codigo)).toEqual(['Q-1'])
    expect(await controlarProyecto(dir)).toEqual([])
  })
})

describe('el framework', () => {
  it('explica el espacio y trae sus plantillas', async () => {
    expect(await readFile(join(MARCO, 'SKILL.md'), 'utf8')).toContain('`referencias/espacio.md`')
    expect(await readFile(join(MARCO, 'referencias', 'espacio.md'), 'utf8')).toMatch(/^# Un espacio/m)
    for (const p of ['estado.md', 'README-docs.md', 'instrucciones-ia.md'])
      expect(await readFile(join(MARCO, 'plantillas', 'espacio', p), 'utf8')).not.toBe('')
  })
})
