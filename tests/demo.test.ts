// Frente Demo (D-264, D-269): las reglas de la demo (elegir el modelo y la máquina de pasos), `demo.json` en el disco,
// adoptar el proyecto que crea la persona, la marca en la ficha (su lector y su control) y la IA falsa de la demo.
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { DemoEnCurso, EstadoDemo } from '../src/compartido/demo'
import { detalleGuia, esIdGuia, GUIAS, type Guia, guiaDe, pasosDe, porQueNo } from '../src/compartido/guias'
import type { EstadoMotor, ModeloIa, PendientesProyecto } from '../src/compartido/puente'
import { Demo } from '../src/main/app/demo'
import { reglaFicha } from '../src/main/core/control/ficha'
import type { ArchivosControl } from '../src/main/core/control/tipos'
import {
  avanzarDemo,
  corteDeTurno,
  elegirModeloDemo,
  estimadoDe,
  type PreguntaDemo,
} from '../src/main/core/demo'
import { armarTarjeta } from '../src/main/core/grilla'
import { leerMetadatos } from '../src/main/core/metadatos'
import { leerPreguntas } from '../src/main/core/visor/preguntas'
import { ArchivoDemo } from '../src/main/infra/demo'
import { turnoDemoFalso } from '../src/main/motor/demo-falsa'
import {
  conGrabada,
  crearMotorGrabado,
  escribirPaginaGrabada,
  escribirPreguntasGrabadas,
  paginaPanaderia,
  turnoGrabado,
} from '../src/main/motor/grabado'
import type { EventoMotor, Motor } from '../src/main/motor/motor'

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
  modo: 'vivo',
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
    expect(await archivo.leer()).toEqual({ ofrecida: false, enCurso: null, guias: [] })
    await writeFile(join(dir, 'demo.json'), '{ roto')
    expect(await archivo.leer()).toEqual({ ofrecida: true, enCurso: null, guias: [] })
    await archivo.guardar({ ofrecida: true, enCurso: { ...EN_CURSO, paso: 4, ruta: 'R/Pan' } })
    expect((await new ArchivoDemo(join(dir, 'demo.json')).leer()).enCurso?.paso).toBe(4)
  })

  async function demo(motor: EstadoMotor = listo(CLAUDE), tardaMs?: number) {
    const avisos: EstadoDemo[] = []
    const ajustes: Record<string, unknown> = {}
    let pendientes: PendientesProyecto = { tipo: 'ok', ruta: '', pendientes: [] }
    const abiertos: string[] = []
    const detenidos: string[] = []
    let n = 0
    const d = new Demo({
      detener: async (r) => {
        detenidos.push(r)
      },
      numerar: async () => `Q-${++n}`,
      ...(tardaMs ? { tardaMs } : {}),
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
      detenidos,
      ponerPendientes: (p: PendientesProyecto) => {
        pendientes = p
      },
    }
  }

  it('las guías vistas (T-216) quedan en demo.json y sobreviven a empezar y terminar la demo', async () => {
    const { d, avisos } = await demo()
    expect((await d.estado()).guias).toEqual([])
    await d.guiaVista('revision')
    await d.guiaVista('revision')
    expect(avisos.at(-1)?.guias).toEqual(['revision'])
    await d.empezar(null)
    await d.terminar()
    await d.guiaVista('ajustes')
    const guardado = JSON.parse(await readFile(join(dir, 'datos', 'demo.json'), 'utf8'))
    expect(guardado).toMatchObject({ ofrecida: true, enCurso: null, guias: ['revision', 'ajustes'] })
    // Un demo.json de antes, sin el campo, se lee sin guías vistas.
    await writeFile(join(dir, 'viejo.json'), JSON.stringify({ version: 1, ofrecida: true, enCurso: null }))
    expect((await new ArchivoDemo(join(dir, 'viejo.json')).leer()).guias).toEqual([])
  })

  it('adopta el proyecto que se crea: la marca en la ficha (conservando lo demás) y el modelo solo para él', async () => {
    const { d, ajustes } = await demo()
    await d.empezar(null)
    const pan = join(dir, 'Pan')
    await mkdir(pan)
    await writeFile(
      join(pan, '.proyecto.json'),
      '{\n  "version": 1,\n  "estado": "idea",\n  "nombre": "Pan"\n}\n',
    )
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

describe('DE-I2: la versión grabada, los cortes y retomar', () => {
  let dir: string
  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'iridium-demo-grabada-'))
  })
  afterEach(async () => {
    await rm(dir, { recursive: true, force: true })
  })

  const ESTADO =
    '# Estado del proyecto\n\n## En qué estamos ahora\n[algo]\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nX\n'
  async function proyecto(nombre = 'Pan'): Promise<string> {
    const r = join(dir, nombre)
    await mkdir(join(r, 'docs', 'respuestas'), { recursive: true })
    await writeFile(join(r, '.proyecto.json'), '{"version":1,"estado":"idea","demo":true}')
    await writeFile(join(r, 'docs', 'estado.md'), ESTADO)
    return r
  }
  const contestar = (r: string, codigo: string, letra: 'A' | 'B') =>
    writeFile(
      join(r, 'docs', 'respuestas', `${codigo}.md`),
      `# ${codigo} — x\n\n**Opción:** ${letra}) algo\n`,
    )
  const estadoDe = (r: string) => readFile(join(r, 'docs', 'estado.md'), 'utf8')

  it('el corte según el final del turno: la conexión, el uso con su hora, y nada fuera de los pasos con IA', () => {
    const e: DemoEnCurso = { ...EN_CURSO, paso: 4, ruta: 'R/Pan' }
    const error = { resultado: 'error' as const, fondo: 0, avance: false }
    expect(corteDeTurno(e, error)).toEqual({ tipo: 'conexion', ia: 'claude' })
    expect(corteDeTurno({ ...e, paso: 6 }, { ...error, agotado: { libera: 99 } })).toEqual({
      tipo: 'agotado',
      ia: 'claude',
      libera: 99,
    })
    expect(corteDeTurno({ ...e, modelo: 'codex:gpt-6-luna' }, error)).toEqual({
      tipo: 'conexion',
      ia: 'codex',
    })
    expect(corteDeTurno(e, { ...error, resultado: 'ok' })).toBeNull()
    expect(corteDeTurno(e, { ...error, resultado: 'detenida' })).toBeNull()
    expect(corteDeTurno({ ...e, paso: 5 }, error)).toBeNull()
    expect(corteDeTurno({ ...e, modo: 'grabada' }, error)).toBeNull()
  })

  it('la página de la panadería sigue lo elegido: qué va primero y si se arma un pedido', () => {
    const aa = paginaPanaderia('A', 'A')
    expect(aa.indexOf('Lunes a sábado')).toBeLessThan(aa.indexOf('Hoy en el mostrador'))
    expect(aa).not.toContain('WhatsApp')
    const bb = paginaPanaderia('B', 'B')
    expect(bb.indexOf('Hoy en el mostrador')).toBeLessThan(bb.indexOf('Lunes a sábado'))
    expect(bb).toContain('Mandar el pedido por WhatsApp')
    expect(bb).toContain("'Hola, quiero pedir:\\n'")
  })

  it('el guion: dos preguntas con su formato; con las respuestas, la página elegida, la prueba y «Procesada»', async () => {
    const pan = await proyecto()
    let n = 4
    const numerar = async () => `Q-${++n}`
    await turnoGrabado(pan, numerar)
    let texto = await estadoDe(pan)
    expect(texto).toContain('versión grabada')
    // La Bandeja las lee: dos decisiones con sus dos opciones y la recomendada.
    const leidas = leerPreguntas(texto)
    expect(leidas.map((q) => q.codigo)).toEqual(['Q-5', 'Q-6'])
    expect(leidas.map((q) => q.opciones.length)).toEqual([2, 2])
    // Sin contestar, otro turno no cambia nada.
    await turnoGrabado(pan, numerar)
    expect(await estadoDe(pan)).toBe(texto)
    await contestar(pan, 'Q-5', 'B')
    await contestar(pan, 'Q-6', 'B')
    await turnoGrabado(pan, numerar)
    texto = await estadoDe(pan)
    expect(texto).not.toContain('Q-5')
    expect(texto).not.toContain('Q-6')
    const prueba = leerPreguntas(texto)
    expect(prueba.map((q) => q.codigo)).toEqual(['Q-7'])
    expect(texto).toContain('  Tipo: prueba')
    expect(texto.match(/ {2}- \[ \]/g)).toHaveLength(3)
    expect(texto).toContain('los productos del día con sus precios')
    const pagina = await readFile(join(pan, 'index.html'), 'utf8')
    expect(pagina).toBe(paginaPanaderia('B', 'B'))
    // Lo que contestó la persona queda; se le suma la línea de procesada.
    const respuesta = await readFile(join(pan, 'docs', 'respuestas', 'Q-5.md'), 'utf8')
    expect(respuesta.startsWith('# Q-5 — x\n\n**Opción:** B) algo\n')).toBe(true)
    expect(respuesta).toContain('> Procesada el')
    // Con la página hecha, nada más.
    await turnoGrabado(pan, numerar)
    expect(await estadoDe(pan)).toBe(texto)
  })

  it('pasar a la grabada en el paso 6 arma la página con lo contestado sobre la idea de la persona', async () => {
    const pan = await proyecto()
    // La IA real dejó sus preguntas y la persona las contestó; el turno de Continuar se cortó.
    await writeFile(
      join(pan, 'docs', 'estado.md'),
      ESTADO.replace(
        '(ninguna)\n',
        '- **Q-1 — ¿Uno?**\n  Tipo: decisión · frena\n  Opciones: A) a · B) b\n- **Q-2 — ¿Dos?**\n  Tipo: decisión · frena\n  Opciones: A) a · B) b\n',
      ),
    )
    await contestar(pan, 'Q-1', 'A')
    await contestar(pan, 'Q-2', 'B')
    const prueba = await escribirPaginaGrabada(pan, undefined, ['Q-1', 'Q-2'])
    expect(prueba).toBe('Q-3')
    expect(await readFile(join(pan, 'index.html'), 'utf8')).toBe(paginaPanaderia('A', 'B'))
    expect(leerPreguntas(await estadoDe(pan)).map((q) => q.codigo)).toEqual(['Q-3'])
  })

  it('las preguntas grabadas pisan la propuesta que haya, sin el numerador: siguen al mayor', async () => {
    const pan = await proyecto()
    await writeFile(join(pan, 'docs', 'estado.md'), ESTADO.replace('[algo]', 'Ver Q-8 de antes'))
    expect(await escribirPreguntasGrabadas(pan)).toEqual(['Q-9', 'Q-10'])
    expect(await estadoDe(pan)).not.toContain('Ver Q-8')
  })

  async function demoCon(tardaMs?: number) {
    const avisos: EstadoDemo[] = []
    const ajustes: Record<string, unknown> = {}
    const detenidos: string[] = []
    let pendientes: PendientesProyecto = { tipo: 'ok', ruta: '', pendientes: [] }
    let n = 0
    const d = new Demo({
      archivo: new ArchivoDemo(join(dir, 'datos', 'demo.json')),
      motor: () => listo(CLAUDE),
      ajustar: async (ruta, a) => {
        ajustes[ruta] = a
      },
      pendientes: async () => pendientes,
      abrir: async () => '',
      existe: async (a) => existsSync(a),
      alCambio: (e) => avisos.push(e),
      registrar: () => {},
      detener: async (r) => {
        detenidos.push(r)
      },
      numerar: async () => `Q-${++n}`,
      ...(tardaMs ? { tardaMs } : {}),
    })
    return {
      d,
      avisos,
      ajustes,
      detenidos,
      ponerPendientes: (p: PendientesProyecto) => {
        pendientes = p
      },
    }
  }
  /** La demo en vivo con su proyecto adoptado y la IA trabajando (paso 4). */
  async function enPaso4(tardaMs?: number) {
    const x = await demoCon(tardaMs)
    const pan = await proyecto()
    await x.d.empezar(null)
    await x.d.creado(pan)
    await x.d.turno(pan)
    expect((await x.d.estado()).enCurso?.paso).toBe(4)
    return { ...x, pan }
  }

  it('un turno con error en el paso 4 corta; Reintentar vuelve al 3; uno bien no corta', async () => {
    const { d, pan } = await enPaso4()
    await d.terminoTurno(pan, { resultado: 'ok', fondo: 0, avance: false })
    expect((await d.estado()).corte).toBeNull()
    await d.terminoTurno(pan, { resultado: 'error', fondo: 0, avance: false })
    expect((await d.estado()).corte).toEqual({ tipo: 'conexion', ia: 'claude' })
    await d.reintentar()
    const e = await d.estado()
    expect(e.corte).toBeNull()
    expect(e.enCurso?.paso).toBe(3)
  })

  it('a los 4 minutos sin preguntas, «tardando»; Esperar lo saca y vuelve a contar', async () => {
    const { d } = await enPaso4(30)
    await expect.poll(async () => (await d.estado()).corte).toEqual({ tipo: 'tardando' })
    await d.esperar()
    expect((await d.estado()).corte).toBeNull()
    await expect.poll(async () => (await d.estado()).corte).toEqual({ tipo: 'tardando' })
    await d.terminar()
  })

  it('seguir con la grabada desde el paso 4: detiene la IA, el modelo grabado y las preguntas de la panadería', async () => {
    const { d, pan, ajustes, detenidos, ponerPendientes } = await enPaso4()
    await d.terminoTurno(pan, { resultado: 'error', fondo: 0, avance: false, agotado: { libera: null } })
    expect((await d.estado()).corte?.tipo).toBe('agotado')
    ponerPendientes({
      tipo: 'ok',
      ruta: pan,
      pendientes: [
        { codigo: 'Q-1', tipo: 'decisión · frena', estado: 'abierta' },
        { codigo: 'Q-2', tipo: 'decisión · frena', estado: 'abierta' },
      ] as unknown as Extract<PendientesProyecto, { tipo: 'ok' }>['pendientes'],
    })
    await d.grabada()
    expect(detenidos).toEqual([pan])
    expect(ajustes[pan]).toEqual({ modelo: 'grabada:demo', esfuerzo: null })
    expect(leerPreguntas(await estadoDe(pan)).map((q) => q.codigo)).toEqual(['Q-1', 'Q-2'])
    await expect.poll(async () => (await d.estado()).enCurso?.paso).toBe(5)
    const e = await d.estado()
    expect(e.corte).toBeNull()
    expect(e.enCurso).toMatchObject({ modo: 'grabada', modelo: 'grabada:demo', preguntas: ['Q-1', 'Q-2'] })
    // En la grabada no hay cortes: un error no corta.
    await d.terminoTurno(pan, { resultado: 'error', fondo: 0, avance: false })
    expect((await d.estado()).corte).toBeNull()
    // Quedármelo: vuelve al modelo de siempre.
    await d.terminar()
    expect(ajustes[pan]).toEqual({ modelo: null, esfuerzo: null })
  })

  it('la versión grabada desde el cartel empieza sin sesión de ninguna IA', async () => {
    const d = new Demo({
      archivo: new ArchivoDemo(join(dir, 'datos', 'demo.json')),
      motor: () => ({ tipo: 'sin-sesion' }),
      ajustar: async () => {},
      pendientes: async () => ({ tipo: 'ok', ruta: '', pendientes: [] }),
      abrir: async () => '',
      existe: async () => false,
      alCambio: () => {},
      registrar: () => {},
      detener: async () => {},
    })
    const e = await d.empezar(null, 'grabada')
    expect(e.enCurso).toMatchObject({ paso: 1, modo: 'grabada', modelo: 'grabada:demo' })
  })

  it('retomar: al abrir con la IA a medio trabajar en el paso 4, vuelve al 3; una demo de DE-I1 es en vivo', async () => {
    const archivo = join(dir, 'datos', 'demo.json')
    await mkdir(join(dir, 'datos'), { recursive: true })
    const { modo: _, ...deAntes } = { ...EN_CURSO, paso: 4, ruta: await proyecto() }
    await writeFile(archivo, JSON.stringify({ version: 1, ofrecida: true, enCurso: deAntes }))
    const { d } = await demoCon()
    expect((await d.estado()).enCurso).toMatchObject({ paso: 3, modo: 'vivo' })
  })

  it('al abrir, si su proyecto se borró por fuera de Iridium, la demo termina: no hay qué retomar (DE-I3)', async () => {
    const archivo = join(dir, 'datos', 'demo.json')
    await mkdir(join(dir, 'datos'), { recursive: true })
    await writeFile(
      archivo,
      JSON.stringify({
        version: 1,
        ofrecida: true,
        enCurso: { ...EN_CURSO, paso: 5, ruta: join(dir, 'Borrado') },
      }),
    )
    const { d } = await demoCon()
    const e = await d.estado()
    expect(e.enCurso).toBeNull()
    expect(e.ofrecida).toBe(true)
    expect(JSON.parse(await readFile(archivo, 'utf8')).enCurso).toBeNull()
  })

  it('el motor con la grabada: su modelo va a la grabada aunque la conversación sea de otra IA', () => {
    const abiertos: string[] = []
    const stub = (nombre: string) =>
      ({
        abrir: (o: { conversacion: string | null }) => {
          abiertos.push(`${nombre}:${o.conversacion}`)
          return {} as never
        },
        conversaciones: async () => [],
        mensajes: async () => [],
        contexto: async () => null,
      }) as unknown as Motor
    const m = conGrabada(stub('claude'), stub('grabado'))
    const op = (modelo: string | null, conversacion: string | null) =>
      ({ carpeta: 'R', conversacion, ajuste: { modelo, esfuerzo: null } }) as Parameters<Motor['abrir']>[0]
    const nada = (_: EventoMotor) => {}
    m.abrir(op('grabada:demo', 'abc'), nada)
    m.abrir(op('haiku', 'abc'), nada)
    m.abrir(op('haiku', 'grabada:falsa-1'), nada)
    expect(abiertos).toEqual(['grabado:abc', 'claude:abc', 'claude:null'])
  })

  it('el motor grabado habla con sus frases, no gasta y escribe el guion', async () => {
    const pan = await proyecto()
    const m = crearMotorGrabado({ pasoMs: 5 })
    const eventos: EventoMotor[] = []
    const fin = new Promise<void>((listo) => {
      const s = m.abrir(
        {
          carpeta: pan,
          conversacion: null,
          ajuste: { modelo: 'grabada:demo', esfuerzo: null },
        } as Parameters<Motor['abrir']>[0],
        (e) => {
          eventos.push(e)
          if (e.tipo === 'cerrada') listo()
        },
      )
      // Lo que escriba la persona no dispara nada de las pruebas («sin red» cortaría al motor falso).
      s.enviar('una panadería sin red')
    })
    await fin
    expect(eventos.find((e) => e.tipo === 'conversacion')).toEqual({
      tipo: 'conversacion',
      id: 'grabada:falsa-1',
    })
    expect(eventos.some((e) => e.tipo === 'uso')).toBe(false)
    expect(eventos.find((e) => e.tipo === 'turno')).toMatchObject({ resultado: 'ok' })
    const dichos = eventos.flatMap((e) =>
      e.tipo === 'mensaje' && e.mensaje.tipo === 'ia' ? [e.mensaje.texto] : [],
    )
    expect(dichos[0]).toContain('versión grabada')
    expect(dichos.at(-1)).toContain('dos preguntas')
    expect(leerPreguntas(await estadoDe(pan))).toHaveLength(2)
  })

  // DE-I3: Empezar de nuevo desde Capacidades y borrar el proyecto de la demo desde su tarjeta.
  it('empezar de nuevo: vuelve al paso 1 sin carpeta, con el modelo elegido; el proyecto grabado vuelve al de siempre', async () => {
    const { d, pan, ajustes } = await enPaso4()
    await d.grabada()
    expect(ajustes[pan]).toEqual({ modelo: 'grabada:demo', esfuerzo: null })
    const e = await d.empezar('opus')
    expect(ajustes[pan]).toEqual({ modelo: null, esfuerzo: null })
    expect(e.enCurso).toMatchObject({
      paso: 1,
      ruta: null,
      modo: 'vivo',
      modelo: 'opus',
      preguntas: [],
      prueba: null,
    })
    expect(e.corte).toBeNull()
  })

  it('borrar el proyecto de la demo en curso la termina; borrar otro no la toca', async () => {
    const { d, pan } = await enPaso4()
    await d.eliminado(join(dir, 'Otro'))
    expect((await d.estado()).enCurso?.paso).toBe(4)
    await d.eliminado(pan)
    const e = await d.estado()
    expect(e.enCurso).toBeNull()
    expect(e.ofrecida).toBe(true)
    expect(e.corte).toBeNull()
  })
})

describe('las guías de cada sección (T-216, D-364)', () => {
  it('once guías de uno a cuatro pasos, cada paso con su marca y un texto corto', () => {
    expect(GUIAS.map((g) => g.id)).toEqual([
      'trabajo',
      'revision',
      'diseno',
      'novedades',
      'scripts',
      'ejecutar',
      'ideas',
      'biblioteca',
      'tienda',
      'enlaces',
      'ajustes',
    ])
    for (const g of GUIAS)
      for (const p of [...g.pasos, ...(g.vacia ? [g.vacia] : [])]) {
        expect(p.marcas.length, g.id).toBeGreaterThan(0)
        // Una acción de hasta unas 10 palabras y una línea más (`research/textos-de-guias.md`).
        expect(p.accion.split(' ').length, p.accion).toBeLessThanOrEqual(12)
        expect(p.detalle.split(' ').length, p.detalle).toBeLessThanOrEqual(18)
      }
    expect(GUIAS.every((g) => g.pasos.length >= 1 && g.pasos.length <= 4)).toBe(true)
    // Sin IA y sin proyecto: las del inicio y Ajustes.
    expect(GUIAS.filter((g) => !g.deProyecto).map((g) => g.id)).toEqual([
      'ideas',
      'biblioteca',
      'tienda',
      'enlaces',
      'ajustes',
    ])
  })

  it('la fila dice cuántos pasos y si se vio; una sección vacía se mira en un globo', () => {
    const diseno = guiaDe('diseno')
    if (!diseno) throw new Error('falta Diseño')
    expect(detalleGuia(diseno, false)).toBe('Las pantallas antes del código, y el sistema · 3 pasos')
    expect(detalleGuia(diseno, true)).toMatch(/· vista$/)
    expect(pasosDe(diseno, true)).toHaveLength(1)
    expect(pasosDe(diseno, false)).toHaveLength(3)
    expect(esIdGuia('ajustes')).toBe(true)
    expect(esIdGuia('otra')).toBe(false)
  })

  it('sin proyecto las de un proyecto no se abren; Ejecutar espera algo para abrir', () => {
    const [revision, ejecutar, biblioteca] = ['revision', 'ejecutar', 'biblioteca'].map((id) => {
      const g = guiaDe(id)
      if (!g) throw new Error(id)
      return g
    }) as [Guia, Guia, Guia]
    expect(porQueNo(revision, null)).toBe('Necesita un proyecto: haz la demo o crea uno')
    expect(porQueNo(biblioteca, null)).toBeNull()
    expect(porQueNo(ejecutar, { ejecutar: null })).toBe('Cuando tu proyecto tenga algo para abrir')
    expect(porQueNo(ejecutar, { ejecutar: { como: 'escritorio' } })).toBeNull()
  })
})
