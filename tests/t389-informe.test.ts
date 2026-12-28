// T-389: el informe de avance desde el último que recibió el usuario. La lista, la marca y cuándo avanza, sin la ventana.
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { mensajeConCitas } from '../src/compartido/citas'
import { citaInforme, citaRepetirInforme, leerPedidoInforme } from '../src/compartido/informe'
import type { EstadoArranque } from '../src/compartido/puente'
import { Conversaciones } from '../src/main/app/conversacion'
import { Informes } from '../src/main/app/informe'
import { leerPreguntasAbiertas } from '../src/main/app/proyectos'
import { type DatosEncargos, leerEncargos, mismoProyecto } from '../src/main/core/encargos'
import { ArchivoInformes } from '../src/main/infra/informes'
import { ArchivoSesiones } from '../src/main/infra/sesiones'
import type { EventoMotor, Motor } from '../src/main/motor/motor'

const MIN = 60_000
const DIA = 24 * 60 * MIN
let raiz: string
let alfa: string
let datos: string
let ahora: number
let encargos: DatosEncargos | null
let semana: EstadoArranque['semana']
let terminos: Map<number, number>
let registro: string[]

const git = (...args: string[]) =>
  execFileSync('git', args, {
    cwd: alfa,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
    env: {
      ...process.env,
      GIT_AUTHOR_DATE: `${Math.floor(ahora / 1000)} +0000`,
      GIT_COMMITTER_DATE: `${Math.floor(ahora / 1000)} +0000`,
    },
  }).trim()
const commit = (que: string) => git('commit', '--allow-empty', '-m', que)
const doc = (ruta: string, texto: string) => writeFile(join(alfa, 'docs', ruta), texto)
const encargo = (id: string, estado: string, historia: [number, string][], mas: object = {}) => ({
  id,
  proyecto: alfa,
  frente: 'armas',
  titulo: `Lo de ${id}`,
  estado,
  historia: historia.map(([cuando, que]) => ({ cuando, que })),
  ...mas,
})
const conEncargos = (...lista: object[]) => {
  encargos = leerEncargos(JSON.stringify({ version: 1, encargos: lista }))
}
const paso = (cuando: number, estado: 'trabajando' | 'terminada', texto: string) => ({
  cuando,
  resultado: 'arranco' as const,
  proyecto: { ruta: alfa, nombre: 'Alfa', estado, preguntas: 0, frenan: 0 },
  avance: { frente: 'Mapa', texto },
})

const informes = () =>
  new Informes({
    archivo: new ArchivoInformes(join(datos, 'informes.json')),
    encargos: async () => encargos,
    pasos: async () => ({ semana, termino: (c) => terminos.get(c) }),
    preguntas: leerPreguntasAbiertas,
    trabajando: () => [],
    mismoProyecto,
    archivos: { encargos: join(datos, 'encargos.json'), pasos: join(datos, 'arranques.json') },
    html: async () => (t) => t,
    alCambio: () => {},
    ahora: () => ahora,
  })
/** Un informe pedido y recibido. */
const recibir = async (i = informes(), proyecto = alfa) => {
  const p = await i.pedir(proyecto, null)
  await p.terminar('Contado.')
  return p.texto
}

beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-informe-'))
  alfa = join(raiz, 'Alfa')
  datos = join(raiz, 'datos')
  await mkdir(join(alfa, 'docs'), { recursive: true })
  await mkdir(datos)
  ahora = Date.now()
  encargos = null
  semana = []
  terminos = new Map()
  registro = []
  await doc('estado.md', '# Estado\n\n## Preguntas abiertas\n- **Q-1 — ¿Va?**\n  Tipo: consulta\n')
  await doc('trabajo.md', '# Trabajo\n')
  await doc('decisiones.md', '# Decisiones\n')
  git('init', '-b', 'dev')
  git('config', 'user.email', 'prueba@ejemplo.com')
  git('config', 'user.name', 'Prueba')
  commit('commit cero')
})
afterEach(() => rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 }))

describe('la lista', () => {
  it('el segundo informe trae solo lo posterior al primero, sin repetir ni perder nada', async () => {
    await doc(
      'trabajo.md',
      `# Trabajo\n\n## T-1 — Lo viejo\nEstado: hecho · Fecha: 2020-01-01\nHecho el 2020-01-01: viejo.\n`,
    )
    conEncargos(
      encargo('E-1', 'hecho', [[ahora - MIN, 'juntado']], { juntado: ahora - MIN, resumen: 'La pistola' }),
    )
    const uno = await recibir()
    expect(uno).toContain('primer informe')
    expect(uno).toContain('E-1')
    expect(uno).toContain('commit cero')
    expect(uno).not.toContain('T-1')

    ahora += 10 * MIN
    conEncargos(
      encargo('E-1', 'hecho', [[ahora - 11 * MIN, 'juntado']], {
        juntado: ahora - 11 * MIN,
        resumen: 'La pistola',
      }),
      encargo('E-2', 'hecho', [[ahora - MIN, 'juntado']], { juntado: ahora - MIN, resumen: 'La plaza' }),
    )
    commit('segundo')
    // Se cerró hoy con la fecha de antes: igual es nuevo.
    await doc(
      'trabajo.md',
      `# Trabajo\n\n## T-1 — Lo viejo\nEstado: hecho · Fecha: 2020-01-01\nHecho el 2020-01-01: viejo.\n\n## T-2 — Lo nuevo\nEstado: hecho · Fecha: 2020-01-01\nHecho el 2020-01-02: anda.\n`,
    )
    await doc('decisiones.md', '# Decisiones\n\n## D-7 — En azul\n\n- **Fecha:** 2020-01-01\n')
    const dos = await recibir()
    for (const esta of ['E-2', 'La plaza', 'segundo', 'T-2', 'anda.', 'D-7 — En azul', 'Q-1'])
      expect(dos).toContain(esta)
    for (const no of ['E-1', 'commit cero', 'T-1 ', 'primer informe']) expect(dos).not.toContain(no)

    ahora += MIN
    const tres = await recibir()
    expect(tres).toContain('No hay nada nuevo')
    expect(tres).toContain('Q-1')
  })

  it('un commit viejo que entra al juntar una copia sale en el próximo', async () => {
    git('checkout', '-q', '-b', 'copia')
    commit('de la copia')
    git('checkout', '-q', 'dev')
    ahora += 10 * MIN
    expect(await recibir()).not.toContain('de la copia')
    ahora += MIN
    git('merge', '-q', '--no-ff', '-m', 'junta', 'copia')
    expect(await recibir()).toContain('de la copia')
  })

  it('un terminado, un frenado, un cancelado y un paso solo, y lo que está en marcha', async () => {
    const c = ahora - 5 * MIN
    conEncargos(
      encargo('E-1', 'hecho', [[c, 'juntado']], {
        juntado: c,
        cierre: {
          hecho: 'La pistola',
          sinInforme: 'era chico',
          fallan: ['El sonido'],
          sinComprobar: ['La mira'],
          sinVolverAMirar: '',
          noAnduvo: '',
          falta: '',
          paraElChat: '',
        },
      }),
      encargo('E-2', 'frenado', [[c, 'frenado: error']], { frenadoPor: 'error', frenos: 2 }),
      encargo('E-3', 'cancelado', [[c, 'cancelado']]),
      encargo('E-4', 'cola', [[c, 'en la cola']]),
      encargo('E-5', 'hecho', [[c, 'juntado']], { juntado: c, proyecto: join(raiz, 'Beta') }),
    )
    semana = [paso(c, 'terminada', 'La plaza'), paso(c + 1, 'trabajando', 'El río')]
    terminos.set(c, c + MIN)
    const t = (await informes().pedir(alfa, null)).texto
    expect(t).toMatch(/terminaron \(1\)\n- E-1 .*La pistola\. FALLA: El sonido\. Sin comprobar: La mira\./)
    expect(t).toMatch(/se frenaron \(1\)\n- E-2 .*falló/)
    expect(t).toMatch(/cancelados \(1\)\n- E-3/)
    expect(t).toMatch(/avanzó solo \(1\)\n.*Mapa: La plaza: terminó/)
    expect(t).toMatch(/En marcha ahora \(2\)\n- E-4 .*en la cola.*\n- Mapa: El río/)
    expect(t).not.toContain('E-5')
  })

  it('un paso que trabajaba en el informe anterior y se cortó sin anotarlo sale en el que sigue', async () => {
    const c = ahora - MIN
    semana = [paso(c, 'trabajando', 'El río')]
    expect(await recibir()).toMatch(/En marcha ahora \(1\)/)
    semana = [
      {
        ...paso(c, 'terminada', 'El río'),
        proyecto: { ruta: alfa, nombre: 'Alfa', estado: 'detenida', preguntas: 0, frenan: 0 },
      },
    ]
    ahora += MIN
    expect(await recibir()).toMatch(/avanzó solo \(1\)\n.*El río: se detuvo/)
    ahora += MIN
    expect(await recibir()).not.toContain('El río')
  })

  it('dice lo que no se pudo leer y lo que ya no guarda todo el período', async () => {
    await recibir()
    ahora += 40 * DIA
    conEncargos()
    await writeFile(join(datos, 'arranques.json'), '{ roto')
    await rm(join(alfa, 'docs', 'decisiones.md'))
    await mkdir(join(alfa, 'docs', 'decisiones.md'))
    const t = await recibir()
    expect(t).toMatch(/Lo que falta en esta lista/)
    expect(t).toMatch(/avance solo: no se pudo leer/)
    expect(t).toMatch(/decisiones.*no se pudo leer/)
    expect(t).toMatch(/encargos: Iridium guarda los terminados 30 días/)
    await rm(join(datos, 'arranques.json'))
    ahora += 10 * DIA
    expect((await informes().pedir(alfa, null)).texto).toMatch(/avance solo: Iridium guarda 7 días/)
  })

  it('lo dice si el historial de git se reescribió', async () => {
    commit('dos')
    await recibir()
    git('reset', '-q', '--hard', 'HEAD~1')
    ahora += MIN
    commit('otro')
    const t = await recibir()
    expect(t).toContain('otro')
    expect(t).toContain('el historial cambió')
  })
})

describe('la marca', () => {
  it('es de cada proyecto y sigue al volver a abrir; uno anterior se relee y se repite sin moverla', async () => {
    const beta = join(raiz, 'Beta')
    await mkdir(join(beta, 'docs'), { recursive: true })
    await recibir()
    expect((await informes().vista(beta)).ultimo).toBeNull()
    const otra = informes()
    const v = await otra.vista(alfa.toUpperCase())
    expect(v).toMatchObject({ ultimo: ahora, nuevas: 0, anteriores: [{ n: 1 }] })
    expect(await otra.leer(alfa, 1)).toMatchObject({ html: 'Contado.', n: 1 })

    const antes = await readFile(join(datos, 'informes.json'), 'utf8')
    ahora += MIN
    commit('commit uno')
    const rep = await otra.pedir(alfa, 1)
    await rep.terminar('Otra vez.')
    expect(rep.texto).toContain('otra vez')
    expect(rep.texto).toContain('commit cero')
    expect(rep.texto).not.toContain('commit uno')
    expect(await readFile(join(datos, 'informes.json'), 'utf8')).toBe(antes)
    expect((await otra.pedir(alfa, 9)).texto).toContain('No está el informe nº 9')
  })

  it('sin git ni documentos, el primero se entiende', async () => {
    const solo = join(raiz, 'Solo')
    await mkdir(solo)
    const t = await recibir(informes(), solo)
    expect(t).toContain('primer informe')
    expect(t).toContain('No hay nada nuevo')
    expect(t).not.toContain('no se pudo leer')
  })
})

it('el pedido se reconoce por su cita, no por las palabras', () => {
  expect(leerPedidoInforme(mensajeConCitas([citaInforme('hoy a las 10:00')], 'corto'))).toEqual({
    repetir: null,
  })
  expect(leerPedidoInforme(mensajeConCitas([citaRepetirInforme(4, 'x')], ''))).toEqual({ repetir: 4 })
  expect(leerPedidoInforme('Dame el informe de avance')).toBeNull()
})

describe('en la conversación', () => {
  let emitir: (e: EventoMotor) => void
  let mandado: string[]
  let c: Conversaciones
  let i: Informes

  beforeEach(() => {
    mandado = []
    const motor = {
      capacidades: () => ({ comandos: true, escondidos: {}, fotos: null }),
      conversaciones: async () => [],
      mensajes: async () => [],
      contexto: async () => null,
      abrir: (_: unknown, alEvento: (e: EventoMotor) => void) => {
        emitir = alEvento
        return {
          enviar: (t: string) => mandado.push(t) > 0,
          detener: async () => {},
          cerrar: () => {},
          ajustar: () => {},
          ponerTono: () => {},
        }
      },
    } as unknown as Motor
    i = informes()
    c = new Conversaciones({
      motor,
      registro: new ArchivoSesiones(join(datos, 'sesiones.json')),
      preguntas: leerPreguntasAbiertas,
      alCambio: () => {},
      informe: (r, repetir) => i.pedir(r, repetir),
      registrar: (t) => registro.push(t),
    })
  })
  const pedir = () => c.seguir(alfa, { texto: mensajeConCitas([citaInforme(null)], '') })
  const dice = (texto: string) =>
    emitir({ tipo: 'mensaje', mensaje: { tipo: 'ia', texto, cuando: ahora, final: true } })
  const termina = (resultado: 'ok' | 'detenida' | 'error') =>
    emitir({ tipo: 'turno', resultado, motivo: null, sigue: false })
  const ultimo = async () => (await i.vista(alfa)).ultimo
  const esperar = () => new Promise((r) => setTimeout(r, 60))

  it('la lista viaja con el pedido y la marca llega hasta que se juntó: lo de mientras tanto sale en el próximo', async () => {
    const junto = ahora
    await pedir()
    expect(mandado[0]).toContain('Informe de avance nº 1')
    expect(await ultimo()).toBeNull()
    ahora += MIN
    commit('mientras escribía')
    dice('Quedó todo.')
    termina('ok')
    await expect.poll(ultimo, { timeout: 5000 }).toBe(junto)
    expect((await i.leer(alfa, 1))?.html).toBe('Quedó todo.')
    await pedir()
    expect(mandado[1]).toContain('mientras escribía')
    expect(mandado[1]).not.toContain('commit cero')
    expect(registro).toEqual([])
  })

  it.each(['detenida', 'error'] as const)('una respuesta %s no mueve la marca', async (como) => {
    await pedir()
    dice('Quedó')
    termina(como)
    await esperar()
    expect(await ultimo()).toBeNull()
    // Lo que diga después tampoco lo da por recibido.
    await c.seguir(alfa, { texto: 'otra cosa' })
    dice('Sí.')
    termina('ok')
    await esperar()
    expect(await ultimo()).toBeNull()
  })

  it('pedido por la herramienta da la misma lista y queda anotado; si el usuario no escribió, no', async () => {
    await c.seguir(alfa, { texto: '¿qué hay de nuevo?' })
    expect(mandado[0]).toBe('¿qué hay de nuevo?')
    const t = await c.informePorHerramienta(alfa, null)
    expect(t).toBe((await i.pedir(alfa, null)).texto)
    expect(await c.informePorHerramienta(alfa, null)).toBe(t)
    dice('Esto.')
    termina('ok')
    await expect.poll(ultimo, { timeout: 5000 }).toBe(ahora)
    expect(await c.informePorHerramienta(alfa, null)).toBeNull()

    await esperar()
    await c.seguir(alfa, { texto: 'Sigue' }, { despierta: true })
    expect(await c.informePorHerramienta(alfa, null)).toBeNull()
  })

  it('con algo de fondo, espera a que retome y termine', async () => {
    await pedir()
    dice('Espero las pruebas.')
    emitir({ tipo: 'fondo', tareas: ['pruebas'] })
    termina('ok')
    await esperar()
    expect(await ultimo()).toBeNull()
    emitir({ tipo: 'fondo', tareas: [] })
    emitir({ tipo: 'retoma' })
    dice('Listo.')
    termina('ok')
    await expect.poll(ultimo, { timeout: 5000 }).toBe(ahora)
    expect((await i.leer(alfa, 1))?.html).toBe('Espero las pruebas.\n\nListo.')
  })
})
