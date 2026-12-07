// Frente Demo (D-264, D-269): las reglas de la demo (elegir el modelo y la máquina de pasos), `demo.json` en el disco,
// adoptar el proyecto que crea la persona, la marca en la ficha (su lector y su control) y la IA falsa de la demo.
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { DemoEnCurso, EstadoDemo } from '../src/compartido/demo'
import type { EstadoMotor, ModeloIa, PendientesProyecto } from '../src/compartido/puente'
import { Demo } from '../src/main/app/demo'
import { reglaFicha } from '../src/main/core/control/ficha'
import type { ArchivosControl } from '../src/main/core/control/tipos'
import { avanzarDemo, elegirModeloDemo, estimadoDe, type PreguntaDemo } from '../src/main/core/demo'
import { armarTarjeta } from '../src/main/core/grilla'
import { leerMetadatos } from '../src/main/core/metadatos'
import { ArchivoDemo } from '../src/main/infra/demo'
import { turnoDemoFalso } from '../src/main/motor/demo-falsa'

const modelo = (id: string, nombre: string, extra: Partial<ModeloIa> = {}): ModeloIa => ({
  id,
  nombre,
  descripcion: '',
  esfuerzos: ['low', 'medium', 'high'],
  modeloReal: null,
  esfuerzoPredeterminado: 'medium',
  ...extra,
})
const listo = (modelos: ModeloIa[]): EstadoMotor => ({ tipo: 'listo', suscripcion: 'max', modelos })
const CLAUDE = [
  modelo('default', 'Default (recommended)'),
  modelo('opus', 'Opus'),
  modelo('haiku', 'Haiku 5.5', { esfuerzos: [], esfuerzoPredeterminado: null }),
]
const CODEX = [
  modelo('codex:gpt-6', 'GPT-6', { motor: 'codex' }),
  modelo('codex:gpt-6-luna', 'GPT-6-Luna', { motor: 'codex' }),
]

describe('elegir el modelo de la demo', () => {
  it('con Claude, Haiku, sin esfuerzo, y lo que gasta; Cambiar ofrece los de las dos IA con el barato primero', () => {
    const { modelo: m, modelos } = elegirModeloDemo(listo([...CLAUDE, ...CODEX]))
    expect(m).toEqual({
      id: 'haiku',
      nombre: 'Haiku 5.5',
      ia: 'claude',
      esfuerzo: null,
      estimado: 'casi nada de tu plan',
      barato: true,
    })
    expect(modelos.map((x) => x.id)).toEqual(['haiku', 'default', 'opus', 'codex:gpt-6-luna', 'codex:gpt-6'])
  })

  it('una familia que cambia de número sigue siendo la barata', () => {
    expect(elegirModeloDemo(listo([modelo('claude-haiku-6', 'Haiku 6')])).modelo?.id).toBe('claude-haiku-6')
  })

  it('solo con Codex, Luna en Bajo, con el estimado del mes gratis', () => {
    const m = elegirModeloDemo(listo(CODEX)).modelo
    expect(m?.id).toBe('codex:gpt-6-luna')
    expect(m?.esfuerzo).toBe('low')
    expect(m?.estimado).toBe('cerca del 1 % de tu uso gratis del mes')
  })

  it('sin familia barata, el predeterminado sin «recomendado»; sin sesión, ninguno', () => {
    const m = elegirModeloDemo(listo([modelo('opus', 'Opus'), modelo('default', 'Default')])).modelo
    expect(m?.id).toBe('default')
    expect(m?.barato).toBe(false)
    expect(m?.estimado).toBe('No sé cuánto gasta este modelo')
    expect(elegirModeloDemo({ tipo: 'sin-sesion' })).toEqual({ modelo: null, modelos: [] })
    expect(estimadoDe('nano')).toBe('cerca del 1 % de tu uso gratis del mes')
  })
})

const EN_CURSO: DemoEnCurso = {
  paso: 1,
  ruta: null,
  modelo: 'haiku',
  esfuerzo: null,
  desde: 0,
  preguntas: [],
  prueba: null,
}
const q = (codigo: string, tipo: string, respondida = false): PreguntaDemo => ({ codigo, tipo, respondida })

describe('la máquina de pasos', () => {
  it('recorre los once pasos con lo que espera cada uno', () => {
    let e = avanzarDemo(EN_CURSO, { tipo: 'vio', marca: 'nuevo-proyecto' })
    expect(e.paso).toBe(2)
    e = avanzarDemo(e, { tipo: 'creado', ruta: 'R/Pan' })
    expect(e).toMatchObject({ paso: 3, ruta: 'R/Pan' })
    e = avanzarDemo(e, { tipo: 'turno', ruta: 'R/Pan' })
    expect(e.paso).toBe(4)
    e = avanzarDemo(e, {
      tipo: 'preguntas',
      ruta: 'R/Pan',
      lista: [q('Q-1', 'decisión · frena'), q('Q-2', 'decisión · frena')],
    })
    expect(e).toMatchObject({ paso: 5, preguntas: ['Q-1', 'Q-2'] })
    // Una contestada no alcanza.
    e = avanzarDemo(e, {
      tipo: 'preguntas',
      ruta: 'R/Pan',
      lista: [q('Q-1', 'decisión', true), q('Q-2', 'decisión')],
    })
    expect(e.paso).toBe(5)
    e = avanzarDemo(e, {
      tipo: 'preguntas',
      ruta: 'R/Pan',
      lista: [q('Q-1', 'decisión', true), q('Q-2', 'decisión', true)],
    })
    expect(e.paso).toBe(6)
    // Las procesó (ya no están) y dejó la prueba.
    e = avanzarDemo(e, { tipo: 'preguntas', ruta: 'R/Pan', lista: [q('Q-3', 'prueba')] })
    expect(e).toMatchObject({ paso: 7, prueba: 'Q-3' })
    e = avanzarDemo(e, { tipo: 'preguntas', ruta: 'R/Pan', lista: [q('Q-3', 'prueba', true)] })
    expect(e.paso).toBe(8)
    for (const n of [9, 10, 11]) {
      e = avanzarDemo(e, { tipo: 'siguiente' })
      expect(e.paso).toBe(n)
    }
    // El 11 termina con Terminar, no con Continuar.
    expect(avanzarDemo(e, { tipo: 'siguiente' })).toBe(e)
  })

  it('lo que no corresponde al paso o al proyecto no avanza', () => {
    const en3 = { ...EN_CURSO, paso: 3, ruta: 'R/Pan' }
    // Una prueba cuando espera las preguntas, un turno de otro proyecto, otro proyecto creado.
    expect(avanzarDemo(en3, { tipo: 'preguntas', ruta: 'R/Pan', lista: [q('Q-1', 'prueba')] })).toBe(en3)
    expect(avanzarDemo(en3, { tipo: 'turno', ruta: 'R/Otro' })).toBe(en3)
    expect(avanzarDemo(en3, { tipo: 'creado', ruta: 'R/Otro' })).toBe(en3)
    expect(avanzarDemo(en3, { tipo: 'siguiente' })).toBe(en3)
    expect(avanzarDemo(EN_CURSO, { tipo: 'turno', ruta: 'R/Pan' })).toBe(EN_CURSO)
  })

  it('con un motor rápido las preguntas llegan antes de ver el turno; una pregunta de más también se espera', () => {
    const en3 = { ...EN_CURSO, paso: 3, ruta: 'R/Pan' }
    const e = avanzarDemo(en3, { tipo: 'preguntas', ruta: 'R/Pan', lista: [q('Q-1', 'Decisión')] })
    expect(e).toMatchObject({ paso: 5, preguntas: ['Q-1'] })
    const mas = avanzarDemo(e, {
      tipo: 'preguntas',
      ruta: 'R/Pan',
      lista: [q('Q-1', 'decisión', true), q('Q-2', 'decisión')],
    })
    expect(mas).toMatchObject({ paso: 5, preguntas: ['Q-1', 'Q-2'] })
  })

  it('con Nuevo proyecto antes de que se vea el cuadro (Enter), lo adopta igual', () => {
    expect(avanzarDemo(EN_CURSO, { tipo: 'creado', ruta: 'R/Pan' })).toMatchObject({ paso: 3, ruta: 'R/Pan' })
  })
})

describe('con carpetas de verdad', () => {
  let dir: string
  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'iridium-demo-'))
  })
  afterEach(async () => {
    await rm(dir, { recursive: true, force: true })
  })

  it('demo.json roto: sin demo en curso y sin volver a ofrecerla sola; sin archivo, se ofrece', async () => {
    const archivo = new ArchivoDemo(join(dir, 'demo.json'))
    expect(await archivo.leer()).toEqual({ ofrecida: false, enCurso: null })
    await writeFile(join(dir, 'demo.json'), '{ roto')
    expect(await archivo.leer()).toEqual({ ofrecida: true, enCurso: null })
    await archivo.guardar({ ofrecida: true, enCurso: { ...EN_CURSO, paso: 4, ruta: 'R/Pan' } })
    expect((await new ArchivoDemo(join(dir, 'demo.json')).leer()).enCurso?.paso).toBe(4)
  })

  async function demo(motor: EstadoMotor = listo(CLAUDE)) {
    const avisos: EstadoDemo[] = []
    const ajustes: Record<string, unknown> = {}
    let pendientes: PendientesProyecto = { tipo: 'ok', ruta: '', pendientes: [] }
    const abiertos: string[] = []
    const d = new Demo({
      archivo: new ArchivoDemo(join(dir, 'datos', 'demo.json')),
      motor: () => motor,
      ajustar: async (ruta, a) => {
        ajustes[ruta] = a
      },
      pendientes: async () => pendientes,
      abrir: async (a) => {
        abiertos.push(a)
        return ''
      },
      existe: async (a) => existsSync(a),
      alCambio: (e) => avisos.push(e),
      registrar: () => {},
    })
    return {
      d,
      avisos,
      ajustes,
      abiertos,
      ponerPendientes: (p: PendientesProyecto) => {
        pendientes = p
      },
    }
  }

  it('adopta el proyecto que se crea: la marca en la ficha (conservando lo demás) y el modelo solo para él', async () => {
    const { d, ajustes } = await demo()
    await d.empezar(null)
    const pan = join(dir, 'Pan')
    await mkdir(pan)
    await writeFile(join(pan, '.proyecto.json'), '{\n  "version": 1,\n  "estado": "idea",\n  "nombre": "Pan"\n}\n')
    await d.vio('nuevo-proyecto')
    await d.creado(pan)
    expect(JSON.parse(await readFile(join(pan, '.proyecto.json'), 'utf8'))).toEqual({
      version: 1,
      estado: 'idea',
      nombre: 'Pan',
      demo: true,
    })
    expect(ajustes[pan]).toEqual({ modelo: 'haiku', esfuerzo: null })
    expect((await d.estado()).enCurso).toMatchObject({ paso: 3, ruta: pan })
    // Otro proyecto después no se adopta.
    const otro = join(dir, 'Otro')
    await mkdir(otro)
    await writeFile(join(otro, '.proyecto.json'), '{"version":1,"estado":"idea"}')
    await d.creado(otro)
    expect(JSON.parse(await readFile(join(otro, '.proyecto.json'), 'utf8')).demo).toBeUndefined()
  })

  it('el primer proyecto sin demo hace que el cartel no vuelva; Ahora no, también', async () => {
    const { d } = await demo()
    await d.creado(join(dir, 'Alfa'))
    expect((await d.estado()).ofrecida).toBe(true)
  })

  it('empezar sin sesión de ninguna IA no se puede', async () => {
    const { d } = await demo({ tipo: 'sin-sesion' })
    await expect(d.empezar(null)).rejects.toThrow('No hay una IA con sesión')
  })

  it('Abrir la página abre solo el index.html del proyecto de la demo, si ya está', async () => {
    const { d, abiertos } = await demo()
    expect(await d.abrirPagina()).toBe('No hay una demo en curso.')
    await d.empezar(null)
    const pan = join(dir, 'Pan')
    await mkdir(pan)
    await writeFile(join(pan, '.proyecto.json'), '{"version":1,"estado":"idea"}')
    await d.creado(pan)
    expect(await d.abrirPagina()).toMatch(/Todavía no está la página/)
    await writeFile(join(pan, 'index.html'), '<p>hola</p>')
    expect(await d.abrirPagina()).toBeNull()
    expect(abiertos).toEqual([join(pan, 'index.html')])
  })

  it('la IA falsa de la demo: dos preguntas; con las dos contestadas, la página y la prueba', async () => {
    const pan = join(dir, 'Pan')
    await mkdir(join(pan, 'docs', 'respuestas'), { recursive: true })
    await writeFile(join(pan, '.proyecto.json'), '{"version":1,"estado":"idea","demo":true}')
    const estado =
      '# Estado\n\n## En qué estamos ahora\n[algo]\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nX\n'
    await writeFile(join(pan, 'docs', 'estado.md'), estado)
    await turnoDemoFalso(pan)
    let texto = await readFile(join(pan, 'docs', 'estado.md'), 'utf8')
    expect(texto).toContain('- **Q-1 — ¿Qué colores lleva la página?**\n  Tipo: decisión · frena')
    expect(texto).toContain('- **Q-2 — ¿Qué va primero?**')
    // Sin contestar, Continuar no cambia nada.
    await turnoDemoFalso(pan)
    expect(await readFile(join(pan, 'docs', 'estado.md'), 'utf8')).toBe(texto)
    for (const c of ['Q-1', 'Q-2']) await writeFile(join(pan, 'docs', 'respuestas', `${c}.md`), `# ${c}\n`)
    await turnoDemoFalso(pan)
    texto = await readFile(join(pan, 'docs', 'estado.md'), 'utf8')
    expect(texto).not.toContain('Q-1')
    expect(texto).toContain('- **Q-3 — Prueba la página**\n  Tipo: prueba')
    expect(existsSync(join(pan, 'index.html'))).toBe(true)
    expect(await readFile(join(pan, 'docs', 'respuestas', 'Q-1.md'), 'utf8')).toContain('> Procesada el')
    // En un proyecto que no es de la demo, nada.
    const alfa = join(dir, 'Alfa')
    await mkdir(join(alfa, 'docs'), { recursive: true })
    await writeFile(join(alfa, '.proyecto.json'), '{"version":1,"estado":"idea"}')
    await writeFile(join(alfa, 'docs', 'estado.md'), estado)
    await turnoDemoFalso(alfa)
    expect(await readFile(join(alfa, 'docs', 'estado.md'), 'utf8')).toBe(estado)
  })
})

describe('la marca en la ficha (D-264)', () => {
  const archivos = (ficha: string | null): ArchivosControl => ({
    estados: [],
    trabajo: null,
    respuestas: new Map(),
    documentos: [],
    frentes: [],
    ficha,
  })

  it('la tarjeta lleva «demo» solo con `"demo": true`', () => {
    const tarjeta = (texto: string) => {
      const metadatos = leerMetadatos(texto)
      return armarTarjeta({
        nombre: 'Pan',
        ruta: 'R/Pan',
        metadatos,
        guia: null,
        icono: null,
        preguntas: { sinResponder: 0, frenan: 0, respondidas: 0 },
      })
    }
    expect(tarjeta('{"version":1,"estado":"idea","demo":true}').demo).toBe(true)
    expect(tarjeta('{"version":1,"estado":"idea"}').demo).toBeUndefined()
    expect(tarjeta('{"version":1,"estado":"idea","demo":"si"}').demo).toBeUndefined()
  })

  it('el control marca un `demo` que no es `true`, en su línea', () => {
    const texto = JSON.stringify({ version: 1, estado: 'idea', demo: 'si' }, null, 2)
    expect(reglaFicha(archivos(texto))).toEqual([
      {
        regla: 'ficha',
        archivo: '.proyecto.json',
        linea: 4,
        texto: 'el campo `demo` lo escribe Iridium: va `true` en el proyecto de la demo, o no va',
      },
    ])
    expect(reglaFicha(archivos('{"version":1,"estado":"idea","demo":true}'))).toEqual([])
  })
})
