// T-64 (frente Orden, D-118, Q-311): las novedades del framework. El lector de `novedades.md`, cuáles le tocan a un
// proyecto, la regla del control, la tarjeta y Skills › Framework con ellas, y el pedido de Ponerse al día.
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  citaPonerseAlDia,
  mensajePonerseAlDia,
  type NovedadFramework,
  novedadesDe,
  textoParaMirar,
} from '../src/compartido/skills'
import { listarProyectos } from '../src/main/app/proyectos'
import { proyectosConFramework } from '../src/main/app/skills'
import { correrControl } from '../src/main/core/control'
import {
  leerNovedades,
  novedadesDelProyecto,
  RUTA_NOVEDADES_EN_REPO,
} from '../src/main/core/novedades-framework'
import { estadoConFramework, ultimaDelFramework } from '../src/main/core/skills'
import { fijarCarpetaFramework } from '../src/main/infra/novedades-framework'

const MUESTRA = [
  '# Novedades del framework',
  '',
  'Lo de arriba no es una novedad.',
  '',
  '## 2026-11-12 — Las piezas llevan ficha',
  'Solo si: docs/diseno/piezas.css',
  'Cada pieza empieza con su `Grupo:`.',
  '',
  '## 2026-11-20 — Cada proyecto dice cómo se abre',
  'La marca en `docs/scripts.md`.',
  'En dos líneas.',
  '',
].join('\r\n')

describe('el lector de novedades.md', () => {
  it('lee la fecha, qué cambió, a quién le toca y qué pide', () => {
    const { novedades, problemas } = leerNovedades(`﻿${MUESTRA}`)
    expect(problemas).toEqual([])
    expect(novedades).toEqual([
      {
        fecha: '2026-11-12',
        titulo: 'Las piezas llevan ficha',
        texto: 'Cada pieza empieza con su `Grupo:`.',
        soloSi: ['docs/diseno/piezas.css'],
      },
      {
        fecha: '2026-11-20',
        titulo: 'Cada proyecto dice cómo se abre',
        texto: 'La marca en `docs/scripts.md`.\nEn dos líneas.',
        soloSi: null,
      },
    ])
  })

  it('marca un título sin fecha, el desorden, un Solo si que sale del proyecto y una sin texto', () => {
    const { problemas } = leerNovedades(
      [
        '## Sin fecha',
        'Algo.',
        '## 2026-11-20 — La nueva',
        'Algo.',
        '## 2026-11-10 — La vieja, después',
        'Solo si: ../otro',
        'Algo.',
        '## 2026-11-21 — Vacía',
        '',
      ].join('\n'),
    )
    expect(problemas.map((p) => p.linea)).toEqual([1, 5, 6, 8])
  })

  it('Solo si con varias rutas: le toca al proyecto que tiene alguna (D-209); una mala marca toda la línea', () => {
    const { novedades, problemas } = leerNovedades(
      [
        '## 2026-11-27 — Las pruebas sin ventanas',
        'Solo si: playwright.config.ts · `playwright.config.js` · app\\playwright.config.mjs',
        'Algo.',
        '## 2026-11-28 — Otra',
        'Solo si: playwright.config.ts · ../afuera',
        'Algo.',
      ].join('\n'),
    )
    expect(novedades[0]?.soloSi).toEqual([
      'playwright.config.ts',
      'playwright.config.js',
      'app/playwright.config.mjs',
    ])
    expect(problemas.map((p) => p.linea)).toEqual([5])
    const solo = novedades.slice(0, 1)
    expect(novedadesDelProyecto(solo, null, (r) => r === 'playwright.config.js')).toHaveLength(1)
    expect(novedadesDelProyecto(solo, null, (r) => r === 'app/playwright.config.mjs')).toHaveLength(1)
    expect(novedadesDelProyecto(solo, null, () => false)).toEqual([])
  })

  it('el novedades.md del framework se lee sin problemas y trae las de D-117, D-119, D-200, D-203, D-209, la calidad de Plantillas, D-219, D-214, D-233, D-254, D-263, D-283, D-282, D-304, D-325, D-278, D-333, T-253, el gasto del evaluador (D-342), la UX en maquetas (D-340), la pasada del evaluador por las pruebas (D-347) lo que saca el evaluador (D-348), el depende que espera algo ya hecho (D-361), «En qué estamos ahora» corto (T-279), la barra de una ventana, la parte de fondo de los plugins (D-373) lo que necesita un armado (D-386), comentar un plugin (D-387), los frentes quietos (D-398) y F8 en Tauri con datos privados (D-400)', async () => {
    const texto = await readFile(RUTA_NOVEDADES_EN_REPO, 'utf8')
    const { novedades, problemas } = leerNovedades(texto)
    expect(problemas).toEqual([])
    expect(novedades.map((n) => n.titulo)).toEqual([
      'Las piezas del design system llevan ficha',
      'Las medidas fijas son tokens',
      'Lo aprobado de un frente va en su ruta',
      'Las ideas del usuario llevan un título corto',
      'Las pruebas no ocupan la pantalla del usuario',
      'Las pruebas sin ventanas no tocan lo que la app recuerda',
      'El design system vive solo en docs/diseno, sin skills de afuera',
      'Cada proyecto dice su tipo',
      'Cada frente dice qué toca',
      'Los números los da Iridium',
      'Las instrucciones de la IA van en AGENTS.md',
      'Lo que sigue en un frente va solo o dice qué espera',
      'Toda app de escritorio se pone al día sola',
      'Las versiones que se publican pasan el repaso de privacidad',
      'Las decisiones dicen qué se decide y qué cambia',
      'Los hitos tienen ruta y los frentes se abren en cualquier hito',
      'Las apps de Android llegan al celular desde Iridium',
      'Los dibujos en texto tienen el marco parejo',
      'El informe del evaluador anota cuánto gastó',
      'La UX se ve en maquetas vivas desde el hito 4',
      'Las pruebas que esperan pasan por el evaluador',
      'El evaluador saca todo lo que una IA puede sacar',
      'Un depende que espera algo ya hecho se marca',
      '«En qué estamos ahora» corto se marca',
      'La barra de una ventana la comprueba el evaluador',
      'Un plugin con acceso completo puede tener una parte de fondo con Node',
      'El armado dice qué necesita de lo que git ignora',
      'Un plugin se comenta con F8',
      'Ningún frente queda quieto sin decir por qué',
      'F8 en una app Tauri puede ir sin captura ni texto, y apagarse',
      'Un juego se trabaja por frentes, sin hitos',
      'En un juego, la captura del motor reemplaza a la maqueta',
      'El instalador escondido no se queda esperando un cartel',
      'Una prueba muestra lo que pide mirar',
      'Lo que investigó un proyecto se suma a la biblioteca',
      'Un plugin se abre en lo que nombra la IA',
      'Un script nombrado en una pregunta lleva su botón',
      'Un plugin se entera de que su sección se ocultó',
      'Los guiones de prueba terminan siempre',
      'El evaluador vuelve a mirar solo cuando hace falta',
      'Actualizar una app Tauri no recrea su acceso directo',
      'Una pregunta muestra solo lo que dice «Muestra:»',
      'Las apps de Android se prueban en el teléfono emulado de la PC',
    ])
    // La del teléfono emulado, solo a los que arman un APK (T-323).
    const conArchivo = (a: string) =>
      novedadesDelProyecto(novedades, '2027-01-01', (r) => r === a)
        .filter((x) => x.titulo.startsWith('Las apps de Android'))
        .map((x) => x.fecha)
    expect(conArchivo('.iridium/apk')).toEqual(['2027-01-02'])
    expect(conArchivo('android/app/src/main/AndroidManifest.xml')).toEqual(['2027-01-02'])
    expect(conArchivo('movil/android/app/src/main/AndroidManifest.xml')).toEqual(['2027-01-02'])
    // Un programa de escritorio en Java también tiene `app/build.gradle`, y no arma un APK.
    expect(conArchivo('app/build.gradle')).toEqual([])
    expect(conArchivo('package.json')).toEqual([])
  })
})

describe('las novedades de un proyecto', () => {
  const { novedades } = leerNovedades(MUESTRA)
  it('solo las de después de su fecha y las que le tocan', () => {
    const conDiseno = () => true
    const sinDiseno = () => false
    expect(novedadesDelProyecto(novedades, '2026-11-08', conDiseno)).toHaveLength(2)
    expect(novedadesDelProyecto(novedades, '2026-11-08', sinDiseno).map((n) => n.fecha)).toEqual([
      '2026-11-20',
    ])
    // La misma fecha ya está al día.
    expect(novedadesDelProyecto(novedades, '2026-11-12', conDiseno).map((n) => n.fecha)).toEqual([
      '2026-11-20',
    ])
    expect(novedadesDelProyecto(novedades, '2026-11-26', conDiseno)).toEqual([])
    expect(novedadesDelProyecto(novedades, null, conDiseno)).toHaveLength(2)
  })

  it('una novedad del mismo día no se pierde: cuenta desde la última hecha (T-145)', () => {
    const delDia = leerNovedades(
      [
        '## 2026-11-27 — Primera del día',
        'Algo.',
        '## 2026-11-27 — Segunda del día',
        'Otra cosa.',
        '## 2026-11-27 — Tercera del día',
        'Y otra.',
      ].join('\n'),
    ).novedades
    const titulos = (u: string | null) =>
      novedadesDelProyecto(delDia, '2026-11-27', () => true, u).map((n) => n.titulo)
    expect(titulos('Primera del día')).toEqual(['Segunda del día', 'Tercera del día'])
    // Sin importar mayúsculas, espacios ni el punto final.
    expect(titulos('  segunda  DEL día. ')).toEqual(['Tercera del día'])
    expect(titulos('Tercera del día')).toEqual([])
    // Sin título, o uno que ya no está, la fecha sola: las del día cuentan como vistas (como antes).
    expect(titulos(null)).toEqual([])
    expect(titulos('Una que se renombró')).toEqual([])
    // Un día anterior con título: las de después de esa fecha, todas.
    expect(novedadesDelProyecto(delDia, '2026-11-26', () => true, 'Primera del día')).toHaveLength(3)
  })

  it('el título de la última hecha sale de la línea **Framework:**', () => {
    expect(ultimaDelFramework('# Docs\n\n**Framework:** 2026-11-27 · Segunda del día\n')).toBe(
      'Segunda del día',
    )
    expect(ultimaDelFramework('**Framework:** 2026-11-27 — «Segunda del día»')).toBe('Segunda del día')
    expect(ultimaDelFramework('**Framework:** 2026-11-27')).toBeNull()
    expect(ultimaDelFramework('# Docs')).toBeNull()
  })

  it('Skills › Framework las lleva solo si hay', () => {
    const base = {
      tieneEstado: true,
      archivado: false,
      estado: 'en-desarrollo' as const,
      reemplazadoPor: null,
      readme: '**Framework:** 2026-11-06',
      avisos: [] as string[],
    }
    expect(estadoConFramework({ ...base, novedades: [] })).toEqual({ tipo: 'al-dia', fecha: '2026-11-06' })
    const e = estadoConFramework({ ...base, novedades })
    expect(e && novedadesDe(e)).toHaveLength(2)
    expect(novedadesDe({ tipo: 'carpeta' })).toEqual([])
  })
})

describe('Ponerse al día', () => {
  const { novedades } = leerNovedades(MUESTRA)
  it('pide cada novedad y la fecha de la última', () => {
    const m = mensajePonerseAlDia(novedades)
    expect(m).toContain('**2026-11-12 — Las piezas llevan ficha.** Cada pieza empieza con su `Grupo:`.')
    expect(m).toContain('La marca en `docs/scripts.md`. En dos líneas.')
    expect(m).toContain('`**Framework:** 2026-11-20 · Cada proyecto dice cómo se abre`')
    expect(m).toContain('cambiaron 2 cosas')
    const c = citaPonerseAlDia(novedades.slice(0, 1))
    expect(c).toMatchObject({ tipo: 'Framework', nombre: 'Ponerse al día · 1 novedad' })
    expect(c.texto).toContain('cambió una cosa')
  })
  it('para mirar, sin las comillas del código', () => {
    expect(textoParaMirar('Usá `--alto-control` y **no** el número')).toBe(
      'Usá --alto-control y no el número',
    )
  })
})

describe('el control', () => {
  const vacio = { estados: [], trabajo: null, respuestas: new Map(), documentos: [], frentes: [] }
  it('revisa novedades.md solo donde está (el repo de Iridium)', () => {
    expect(correrControl(vacio).filter((a) => a.regla === 'novedades')).toEqual([])
    expect(correrControl({ ...vacio, novedades: MUESTRA }).filter((a) => a.regla === 'novedades')).toEqual([])
    const repetida = correrControl({
      ...vacio,
      novedades:
        '## 2026-11-12 — La misma\nAlgo.\n## 2026-11-12 — La misma.\nOtra.\n## 2026-11-13 — La misma\nBien.',
    })
    expect(repetida.filter((a) => a.regla === 'novedades')).toEqual([
      expect.objectContaining({
        linea: 3,
        texto: expect.stringContaining('ya hay una novedad del 2026-11-12'),
      }),
    ])
    const avisos = correrControl({ ...vacio, novedades: '## 2026-11-12 Sin raya\nAlgo.' })
    expect(avisos.filter((a) => a.regla === 'novedades')).toEqual([
      expect.objectContaining({ regla: 'novedades', archivo: RUTA_NOVEDADES_EN_REPO, linea: 1 }),
    ])
  })
})

describe('la tarjeta y Skills › Framework, con el disco', () => {
  let raiz: string
  let framework: string
  beforeEach(async () => {
    raiz = await mkdtemp(join(tmpdir(), 'iridium-novedades-'))
    framework = join(raiz, '.framework')
    await mkdir(framework)
    // `Solo si:` una carpeta (`docs/ux`), para que los proyectos de muestra no tengan avisos del diseño.
    await writeFile(join(framework, 'novedades.md'), MUESTRA.replace('docs/diseno/piezas.css', 'docs/ux'))
    fijarCarpetaFramework(framework)
    const proyecto = async (nombre: string, fecha: string, ux: boolean) => {
      const docs = join(raiz, nombre, 'docs')
      await mkdir(docs, { recursive: true })
      await writeFile(
        join(docs, 'estado.md'),
        [
          '# Estado',
          '',
          '**Última actualización:** 2026-11-26',
          '',
          '## Hito actual',
          '10 — Operación — en curso',
          '',
          '## Preguntas abiertas',
          '(ninguna)',
          '',
          '## Próximo paso',
          'Seguir.',
          '',
        ].join('\n'),
      )
      await writeFile(join(docs, 'trabajo.md'), '# Trabajo\n')
      await writeFile(join(docs, 'README.md'), `# Docs\n\n**Framework:** ${fecha}\n`)
      if (ux) await mkdir(join(docs, 'ux'))
    }
    await proyecto('Alfa', '2026-11-08', true)
    await proyecto('Beta', '2026-11-08', false)
    await proyecto('Gamma', '2026-11-26', true)
  })
  afterEach(async () => {
    fijarCarpetaFramework(null)
    await rm(raiz, { recursive: true, force: true })
  })

  it('cada tarjeta trae las suyas y Skills › Framework las pone antes de los que están al día', async () => {
    const lista = await listarProyectos(raiz)
    if (lista.tipo !== 'lista') throw new Error(lista.mensaje)
    const de = (n: string) => {
      const f = lista.proyectos.find((p) => p.nombre === n)?.framework
      return f && f !== 'viejo' ? (f.novedades ?? []).map((x: NovedadFramework) => x.fecha) : null
    }
    expect(de('Alfa')).toEqual(['2026-11-12', '2026-11-20'])
    expect(de('Beta')).toEqual(['2026-11-20'])
    expect(de('Gamma')).toEqual([])
    expect(lista.proyectos.every((p) => p.framework !== 'viejo' && p.framework?.avisos.length === 0)).toBe(
      true,
    )
    const filas = await proyectosConFramework(lista.proyectos)
    expect(filas.at(-1)?.nombre).toBe('Gamma')
    expect(novedadesDe(filas.find((f) => f.nombre === 'Alfa')?.estado ?? { tipo: 'carpeta' })).toHaveLength(2)
  })
})
