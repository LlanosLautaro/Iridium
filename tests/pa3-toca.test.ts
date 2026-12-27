// En paralelo, parte 2 (T-158, D-233): la línea `**Toca:**` de cada frente, lo que choca entre dos frentes, la regla
// del control y el Mapa con los choques que calcula Iridium.
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { Documentos } from '../src/main/app/documentos'
import { mapaDe } from '../src/main/app/mapa'
import { leerPreguntasAbiertas } from '../src/main/app/proyectos'
import { type ArchivosControl, correrControl } from '../src/main/core/control'
import { choquesDeFrentes, compartido, leerToca } from '../src/main/core/toca'

const cabecera = (toca: string | null) =>
  [
    '# Estado del módulo: Galería',
    '',
    '**Tipo:** sección',
    '**Última actualización:** 2026-12-02',
    ...(toca === null ? [] : [`**Toca:** ${toca}`]),
    '',
    '## Ruta',
    '- [x] Lo primero',
    '- [ ] Lo que sigue (chico)',
    '',
    '**Toca:** `esto/no/cuenta/`',
  ].join('\n')

describe('leer «Toca»', () => {
  it('las rutas entre comillas invertidas, separadas por « · », sin la barra final ni «./»', () => {
    const t = leerToca(cabecera('`src/galeria/` · `./src/core/fotos.ts` · `tests\\galeria.test.ts`'))
    expect(t).toEqual({
      linea: 5,
      rutas: ['src/galeria', 'src/core/fotos.ts', 'tests/galeria.test.ts'],
      problemas: [],
    })
  })

  it('«nada fuera de su carpeta» es una lista vacía; sin la línea en la cabecera, null', () => {
    expect(leerToca(cabecera('nada fuera de su carpeta.'))?.rutas).toEqual([])
    expect(leerToca(cabecera(null))).toBeNull()
  })

  it('marca lo mal escrito y deja afuera las rutas que no sirven', () => {
    const t = leerToca(
      cabecera(
        '`src/a.ts` · `docs/estado.md` · `docs/04-ux.md` · `src/*.css` · `../otro/` · `C:/x` · `docs/modulos/galeria/ux.md`',
      ),
      'galeria',
    )
    expect(t?.rutas).toEqual(['src/a.ts'])
    expect(t?.problemas).toHaveLength(6)
    expect(t?.problemas.join('\n')).toMatch(/lo tocan todos/)
    expect(t?.problemas.join('\n')).toMatch(/comodines/)
    expect(t?.problemas.join('\n')).toMatch(/sin `\.\.`/)
    expect(t?.problemas.join('\n')).toMatch(/carpeta del frente/)
    expect(leerToca(cabecera('src/a.ts, tests/'))?.problemas[0]).toMatch(/comillas invertidas/)
    expect(leerToca(cabecera('`src/a.ts` y `tests/`'))?.problemas[0]).toMatch(/comillas invertidas/)
  })
})

describe('qué choca', () => {
  it('una carpeta choca con lo que tiene adentro; de cada par queda lo más preciso', () => {
    expect(compartido(['src/core'], ['src/core/fotos.ts', 'src/ui'])).toEqual(['src/core/fotos.ts'])
    expect(compartido(['src/core/fotos.ts'], ['src/core'])).toEqual(['src/core/fotos.ts'])
    expect(compartido(['src/a.ts'], ['src/a.ts'])).toEqual(['src/a.ts'])
    // Un nombre que empieza igual no es la misma carpeta.
    expect(compartido(['src/core'], ['src/core-viejo/x.ts'])).toEqual([])
  })

  it('cada frente con quién choca; el que no tiene «Toca» no choca con nadie', () => {
    const r = choquesDeFrentes([
      { clave: 'alfa', toca: ['src/alfa', 'src/comun.ts'] },
      { clave: 'beta', toca: ['src/beta', 'src/comun.ts'] },
      { clave: 'gamma', toca: ['src/gamma'] },
      { clave: 'delta', toca: null },
    ])
    expect(r.get('alfa')).toEqual([{ clave: 'beta', en: ['src/comun.ts'] }])
    expect(r.get('beta')).toEqual([{ clave: 'alfa', en: ['src/comun.ts'] }])
    expect(r.get('gamma')).toEqual([])
    expect(r.get('delta')).toEqual([])
  })
})

const GENERAL = `# Estado del proyecto

**Última actualización:** 2026-12-02

## Hito actual
10 — Operación — en curso

## Módulos
| Frente | Tipo | Paso | Estado |
|---|---|---|---|
| Galería (\`modulos/galeria/estado.md\`) | sección | 7. Construcción | en curso |
| Avisos (\`modulos/avisos/estado.md\`) | sección | en operación | hecho |
| Notas (\`modulos/notas/estado.md\`) | sección | en operación | hecho |

## Preguntas abiertas
(ninguna)

## Próximo paso
Seguir.
`

const modulo = (nombre: string, toca: string | null, ruta: string) =>
  [
    `# Estado del módulo: ${nombre}`,
    '',
    '**Tipo:** sección',
    '**Última actualización:** 2026-12-02',
    ...(toca === null ? [] : [`**Toca:** ${toca}`]),
    '',
    '## Ruta',
    ruta,
    '',
  ].join('\n')

describe('el control', () => {
  const control = (galeria: string, avisos: string, notas: string) => {
    const a: ArchivosControl = {
      estados: [
        { ruta: 'docs/estado.md', texto: GENERAL },
        { ruta: 'docs/modulos/galeria/estado.md', texto: galeria },
        { ruta: 'docs/modulos/avisos/estado.md', texto: avisos },
        { ruta: 'docs/modulos/notas/estado.md', texto: notas },
      ],
      trabajo: '',
      respuestas: new Map(),
      documentos: [],
      frentes: [
        { carpeta: 'galeria', nombre: 'Galería' },
        { carpeta: 'avisos', nombre: 'Avisos' },
        { carpeta: 'notas', nombre: 'Notas' },
      ],
    }
    return correrControl(a).filter((x) => x.regla === 'toca')
  }

  it('lo pide al frente en curso y al que tiene un paso por hacer; no al que no tiene nada por hacer', () => {
    const avisos = control(
      modulo('Galería', null, '- [x] Hecho'),
      modulo('Avisos', null, '- [x] Hecho\n- [ ] Sonar al terminar (chico)'),
      modulo('Notas', null, '- [x] Hecho\n- [-] Descartado'),
    )
    expect(avisos.map((a) => a.archivo)).toEqual([
      'docs/modulos/galeria/estado.md',
      'docs/modulos/avisos/estado.md',
    ])
    expect(avisos[0]?.texto).toMatch(/falta `\*\*Toca:\*\*`/)
  })

  it('una rama por hacer también cuenta', () => {
    const avisos = control(
      modulo('Galería', '`src/galeria/`', '- [x] Hecho'),
      modulo('Avisos', null, '- [x] Hecho\n  - [ ] Una rama (chico)'),
      modulo('Notas', 'nada fuera de su carpeta', '- [x] Hecho'),
    )
    expect(avisos.map((a) => a.archivo)).toEqual(['docs/modulos/avisos/estado.md'])
  })

  it('marca lo mal escrito con su línea, aunque el frente no tenga nada por hacer', () => {
    const avisos = control(
      modulo('Galería', '`src/galeria/`', '- [x] Hecho'),
      modulo('Avisos', 'nada fuera de su carpeta', '- [x] Hecho'),
      modulo('Notas', '`docs/trabajo.md`', '- [x] Hecho'),
    )
    expect(avisos).toEqual([
      expect.objectContaining({
        archivo: 'docs/modulos/notas/estado.md',
        linea: 5,
        texto: expect.stringMatching(/lo tocan todos/),
      }),
    ])
  })
})

describe('el Mapa', () => {
  let raiz: string
  afterEach(async () => {
    await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 })
  })

  it('cada frente lleva su «Toca» y con quién choca', async () => {
    raiz = await mkdtemp(join(tmpdir(), 'iridium-pa3-'))
    const escribir = async (ruta: string, texto: string) => {
      await mkdir(join(raiz, ruta, '..'), { recursive: true })
      await writeFile(join(raiz, ruta), texto)
    }
    await escribir('docs/estado.md', GENERAL)
    await escribir('docs/README.md', '# Docs\n\n**Framework:** 2026-12-02\n')
    await escribir(
      'docs/modulos/galeria/estado.md',
      modulo('Galería', '`src/galeria/` · `src/comun.ts`', '- [ ] Uno (chico)'),
    )
    await escribir(
      'docs/modulos/avisos/estado.md',
      modulo('Avisos', '`src/avisos/` · `src/comun.ts`', '- [ ] Dos (chico)'),
    )
    await escribir('docs/modulos/notas/estado.md', modulo('Notas', null, '- [ ] Tres (chico)'))
    const m = mapaDe(await new Documentos().de(raiz), await leerPreguntasAbiertas(raiz))
    if (m.tipo !== 'mapa') throw new Error(m.tipo)
    const de = (clave: string) => m.frentes.find((f) => f.clave === clave)
    expect(de('galeria')?.toca).toEqual(['src/galeria', 'src/comun.ts'])
    expect(de('galeria')?.choques).toEqual([{ clave: 'avisos', en: ['src/comun.ts'] }])
    expect(de('avisos')?.choques).toEqual([{ clave: 'galeria', en: ['src/comun.ts'] }])
    expect(de('notas')?.toca).toBeNull()
    expect(de('notas')?.choques).toEqual([])
  })
})

describe('el framework', () => {
  it('la plantilla del frente trae «Toca» y formatos/ruta.md lo explica', async () => {
    const base = 'recursos/plugins/iridium/skills/iridium'
    const plantilla = await readFile(`${base}/plantillas/modulo/estado.md`, 'utf8')
    expect(plantilla).toMatch(/^\*\*Toca:\*\*/m)
    const ruta = await readFile(`${base}/formatos/ruta.md`, 'utf8')
    expect(ruta).toMatch(/\*\*Lo que toca:\*\*/)
    expect(ruta).toMatch(/nada fuera de su carpeta/)
  })
})
