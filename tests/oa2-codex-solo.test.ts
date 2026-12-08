// OA-I2: Codex trabaja solo como Claude (frente OpenAI, D-244). El avance solo elige la IA de cada proyecto solo si el
// ajuste lo pide; cada IA mira su propio uso (sin uso de Claude, lo de Codex sigue, y al revés); dos a la vez, uno con
// cada IA; y con el Codex falso detrás del repartidor, la conversación abre con la IA elegida y el control al terminar
// el turno le devuelve a Codex lo mal escrito.
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { AjusteAvance, ModeloIa, UsoSuscripcion, VentanaUso } from '../src/compartido/puente'
import { AvanceSolo, type DependenciasAvance, type Ia } from '../src/main/app/avance'
import { controlarProyecto } from '../src/main/app/control'
import { Conversaciones } from '../src/main/app/conversacion'
import { leerPreguntasAbiertas } from '../src/main/app/proyectos'
import { AJUSTE_AVANCE_INICIAL, disponibleCodex, type PasoSolo } from '../src/main/core/avance'
import { ENCABEZADO_CONTROL } from '../src/main/core/control'
import { ArchivoArranques } from '../src/main/infra/arranques'
import { ArchivoSesiones } from '../src/main/infra/sesiones'
import { crearMotorFalso } from '../src/main/motor/motor'
import { codexDesdeMotor, crearMotorRepartidor } from '../src/main/motor/repartidor'

const MIN = 60_000
const HORA = 60 * MIN
const AHORA = new Date(2026, 11, 3, 3, 0).getTime()
// Un modelo de Codex elegido para el avance (D-252); el motor sigue sabiendo llevar dos IA a la vez.
const conProyecto: AjusteAvance = { ...AJUSTE_AVANCE_INICIAL, prendido: true, modelo: 'codex:gpt-falso-mini' }

const usoClaude = (periodo: number): UsoSuscripcion => ({
  cincoHoras: { usado: periodo, libera: AHORA + 2 * HORA, agotada: periodo >= 100 },
  semana: { usado: 30, libera: null, agotada: false },
  ritmo: null,
  leido: AHORA,
})
const ventana = (usado: number, agotada = false): VentanaUso => ({
  usado,
  libera: AHORA + 20 * 24 * HORA,
  agotada,
})
const paso = (proyecto: string, cambio: Partial<PasoSolo> = {}): PasoSolo => ({
  ruta: `C:\\P\\${proyecto}`,
  proyecto,
  frente: 'Galería',
  carpeta: 'galeria',
  texto: `Ver las fotos de ${proyecto}`,
  tamano: 'chico',
  linea: 7,
  enCurso: true,
  actualizado: AHORA - 24 * HORA,
  ...cambio,
})

let dir: string
beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'iridium-oa2-'))
})
afterEach(async () => {
  await rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 })
})

describe('cuánto de Codex puede usar (D-244)', () => {
  it('lo que queda de su ventana menos lo que deja libre; nada agotada, sin uso o en el tope', () => {
    expect(disponibleCodex(ventana(20), conProyecto, AHORA)).toBe(80)
    expect(disponibleCodex(ventana(20), { ...conProyecto, libre: 30 }, AHORA)).toBe(50)
    expect(disponibleCodex(ventana(20, true), conProyecto, AHORA)).toBeNull()
    expect(disponibleCodex(null, conProyecto, AHORA)).toBeNull()
    expect(disponibleCodex(ventana(60), { ...conProyecto, semana: 60 }, AHORA)).toBeNull()
    // Una ventana que ya se liberó cuenta entera.
    expect(disponibleCodex({ usado: 90, libera: AHORA - MIN, agotada: false }, conProyecto, AHORA)).toBe(100)
  })
})

describe('el avance solo con dos IA (D-244, D-252)', () => {
  /** Alfa tiene un modelo de Claude; Beta, uno de Codex. */
  function armar(
    cambio: Partial<DependenciasAvance> = {},
    o: { claude?: number; codex?: VentanaUso | null } = {},
  ) {
    let ahora = AHORA
    const trabajando = new Set<string>()
    const arrancados: { ruta: string; ia: Ia }[] = []
    const leidos = { claude: 0, codex: 0 }
    const archivo = new ArchivoArranques(join(dir, 'arranques.json'))
    const a = new AvanceSolo({
      ajuste: async () => conProyecto,
      apagados: async () => ({ proyectos: [], frentes: [] }),
      usoActual: () => usoClaude(o.claude ?? 10),
      leerUso: async () => {
        leidos.claude++
        return usoClaude(o.claude ?? 10)
      },
      bandeja: async () => [],
      pasos: async () => [paso('Alfa'), paso('Beta')],
      enMarcha: () => [...trabajando],
      sesionLista: async () => true,
      iaDelProyecto: async (ruta) => (ruta.endsWith('Beta') ? 'codex' : 'claude'),
      usoCodex: async () => {
        leidos.codex++
        return o.codex === undefined ? ventana(5) : o.codex
      },
      arrancar: async (ruta, _marca, _texto, _paso, ia) => {
        arrancados.push({ ruta, ia })
        trabajando.add(ruta)
      },
      archivo,
      segundosSinUsar: () => 20 * 60,
      ahora: () => ahora,
      ...cambio,
    })
    return {
      a,
      archivo,
      arrancados,
      trabajando,
      leidos,
      pasar: (ms: number) => {
        ahora += ms
      },
    }
  }

  it('con el ajuste en Claude (el de siempre), todo va con Claude y no se lee el uso de Codex', async () => {
    const { a, arrancados, leidos } = armar({ ajuste: async () => ({ ...conProyecto, modelo: null }) })
    await a.mirar()
    await a.mirar()
    expect(arrancados).toEqual([
      { ruta: 'C:\\P\\Alfa', ia: 'claude' },
      { ruta: 'C:\\P\\Beta', ia: 'claude' },
    ])
    expect(leidos.codex).toBe(0)
  })

  it('con la IA de cada proyecto, dos a la vez: Alfa con Claude y Beta con Codex, cada uno con su uso anotado', async () => {
    const { a, archivo, arrancados, trabajando, leidos, pasar } = armar()
    await a.mirar()
    await a.mirar()
    expect(arrancados).toEqual([
      { ruta: 'C:\\P\\Alfa', ia: 'claude' },
      { ruta: 'C:\\P\\Beta', ia: 'codex' },
    ])
    let { momentos } = await archivo.leer()
    expect(momentos.map((m) => [m.proyecto?.nombre, m.ia ?? 'claude', m.uso?.antes])).toEqual([
      ['Alfa', 'claude', { periodo: 10, semana: 30 }],
      ['Beta', 'codex', { periodo: 5, semana: 0 }],
    ])
    // Al terminar solo el de Codex, se lee su uso y no el de Claude (leerlo abre Claude Code).
    const antes = leidos.claude
    trabajando.delete('C:\\P\\Beta')
    pasar(MIN)
    await a.mirar()
    ;({ momentos } = await archivo.leer())
    expect(momentos[1]?.uso?.despues).toEqual({ periodo: 5, semana: 0 })
    expect(leidos.claude).toBe(antes)
  })

  it('sin uso de Claude, lo de Codex sigue; sin el de Codex, lo de Claude', async () => {
    const sinClaude = armar({}, { claude: 100 })
    await sinClaude.a.mirar()
    expect(sinClaude.arrancados).toEqual([{ ruta: 'C:\\P\\Beta', ia: 'codex' }])

    const sinCodex = armar({}, { codex: ventana(100, true) })
    await sinCodex.a.mirar()
    await sinCodex.a.mirar()
    expect(sinCodex.arrancados).toEqual([{ ruta: 'C:\\P\\Alfa', ia: 'claude' }])
  })

  it('lo de Codex no necesita la sesión de Claude', async () => {
    const { a, arrancados } = armar({ sesionLista: async () => false })
    await a.mirar()
    await a.mirar()
    expect(arrancados).toEqual([{ ruta: 'C:\\P\\Beta', ia: 'codex' }])
  })

  it('el tope de la semana también frena a Codex: lo mediano no cabe con poco libre', async () => {
    const { a, arrancados } = armar(
      { pasos: async () => [paso('Beta', { tamano: 'mediano' })] },
      { codex: ventana(70) },
    )
    await a.mirar()
    expect(arrancados).toEqual([])
  })

  // T-227: lo que pide libre cada tamaño con Codex sale de lo medido con Codex, en su ventana y con su plan.
  it('con Codex, lo que pide libre sale de lo medido con Codex; lo de Claude no cuenta', async () => {
    const mediano = { pasos: async () => [paso('Beta', { tamano: 'mediano' as const })] }
    const medidas = (plan: string) =>
      [3, 5, 4].map((gasto, i) => ({
        plan,
        tamano: 'mediano' as const,
        cuando: AHORA - (i + 1) * HORA,
        gasto,
      }))
    // Sin medidas de Codex (solo de Claude Max), un mediano pide 40 %: con 60 % usado no arranca.
    const soloClaude = armar(
      { ...mediano, plan: () => 'max', planCodex: () => 'codex:plus' },
      { codex: ventana(60) },
    )
    await soloClaude.archivo.guardar({ medidas: medidas('max') })
    await soloClaude.a.mirar()
    expect(soloClaude.arrancados).toEqual([])
    // Con medianos de Codex Plus de hasta 5 %, pide 10 %: arranca y anota el plan de Codex.
    const conCodex = armar(
      { ...mediano, plan: () => 'max', planCodex: () => 'codex:plus' },
      { codex: ventana(60) },
    )
    await conCodex.archivo.guardar({ medidas: medidas('codex:plus') })
    await conCodex.a.mirar()
    expect(conCodex.arrancados).toEqual([{ ruta: 'C:\\P\\Beta', ia: 'codex' }])
    expect((await conCodex.archivo.leer()).momentos[0]).toMatchObject({ ia: 'codex', plan: 'codex:plus' })
  })

  it('una sesión de Codex sin uso hace esperar solo a Codex', async () => {
    const { a, archivo, arrancados, trabajando, pasar } = armar({
      pasos: async () => [paso('Beta'), paso('Alfa')],
      ajuste: async () => ({ ...conProyecto, aLaVez: 1 }),
    })
    await a.mirar()
    expect(arrancados).toEqual([{ ruta: 'C:\\P\\Beta', ia: 'codex' }])
    trabajando.clear()
    a.sinUso('C:\\P\\Beta', null, 'codex')
    pasar(MIN)
    await a.mirar()
    // Codex espera media hora, pero Alfa va con Claude.
    expect(arrancados.at(-1)).toEqual({ ruta: 'C:\\P\\Alfa', ia: 'claude' })
    expect((await archivo.leer()).momentos[0]?.agotado).toBe(true)
  })
})

describe('la conversación con el Codex falso detrás del repartidor (D-244)', () => {
  const MODELO: ModeloIa = {
    id: 'codex:gpt-falso-mini',
    nombre: 'GPT falso mini',
    descripcion: 'El más barato',
    esfuerzos: ['low'],
    modeloReal: 'gpt-falso-mini',
    esfuerzoPredeterminado: 'low',
    motor: 'codex',
  }
  const ESTADO = `# Estado del proyecto

**Última actualización:** 2026-12-03

## Hito actual
1 — Exploración — en curso

## Preguntas abiertas
(ninguna)

## Próximo paso
Seguir explorando.
`

  async function armar(modeloDelProyecto: string = MODELO.id) {
    const alfa = join(dir, 'Alfa')
    await mkdir(join(alfa, 'docs'), { recursive: true })
    await writeFile(join(alfa, 'docs', 'estado.md'), ESTADO)
    await writeFile(join(alfa, 'docs', 'README.md'), '# Docs\n\n**Framework:** 2026-11-06\n')
    await writeFile(join(alfa, 'docs', 'trabajo.md'), '# Trabajo\n')
    const turnos: { ia: Ia; texto: string }[] = []
    /** La IA deja una pregunta sin «Tipo:» y la corrige cuando el control se la devuelve. */
    const turno = (ia: Ia) => async (carpeta: string, texto: string) => {
      turnos.push({ ia, texto })
      const ruta = join(carpeta, 'docs', 'estado.md')
      const antes = await readFile(ruta, 'utf8')
      if (texto.startsWith(ENCABEZADO_CONTROL))
        await writeFile(ruta, antes.replace('  Contexto: sin tipo.', '  Tipo: consulta\n  Contexto: ok.'))
      else
        await writeFile(ruta, antes.replace('(ninguna)', '- **Q-1 — ¿Mal escrita?**\n  Contexto: sin tipo.'))
    }
    const motor = crearMotorRepartidor(
      crearMotorFalso({ pasoMs: 5, alTurno: turno('claude') }),
      codexDesdeMotor(crearMotorFalso({ pasoMs: 5, alTurno: turno('codex') }), [MODELO]),
    )
    const fichas: { estado: string; preguntas: number }[] = []
    const c = new Conversaciones({
      motor,
      registro: new ArchivoSesiones(join(dir, 'datos', 'sesiones.json')),
      preguntas: leerPreguntasAbiertas,
      // El proyecto eligió el modelo de Codex (salvo que la prueba diga otro).
      ajuste: async () => ({ modelo: modeloDelProyecto, esfuerzo: 'low' }),
      control: controlarProyecto,
      alCambio: (x) => {
        if (x.ficha) fichas.push({ estado: x.ficha.estado, preguntas: x.ficha.preguntas.length })
      },
    })
    return { c, alfa, turnos, fichas }
  }

  async function hasta(condicion: () => boolean, ms = 10_000): Promise<void> {
    const fin = Date.now() + ms
    while (!condicion()) {
      if (Date.now() > fin) throw new Error('No pasó a tiempo')
      await new Promise((r) => setTimeout(r, 5))
    }
  }

  it('el avance con Codex abre con Codex, y el control le devuelve a Codex lo mal escrito', async () => {
    const { c, alfa, turnos, fichas } = await armar()
    await c.seguir(
      alfa,
      { nueva: true, texto: 'Avance solo: seguí…' },
      { arranque: AHORA, motivo: 'avance', paso: 'Ver', ia: 'codex' },
    )
    await hasta(() => fichas.at(-1)?.estado === 'terminada' && fichas.at(-1)?.preguntas === 1)
    expect(turnos.map((t) => t.ia)).toEqual(['codex', 'codex'])
    expect(turnos[1]?.texto).toContain('Q-1: falta la línea «Tipo:»')
    expect(await readFile(join(alfa, 'docs', 'estado.md'), 'utf8')).toContain('Tipo: consulta')
  })

  it('el avance con Claude abre con Claude aunque el proyecto tenga un modelo de Codex', async () => {
    const { c, alfa, turnos, fichas } = await armar()
    await c.seguir(
      alfa,
      { nueva: true, texto: 'Avance solo: seguí…' },
      { arranque: AHORA, motivo: 'avance', paso: 'Ver', ia: 'claude' },
    )
    await hasta(() => fichas.at(-1)?.estado === 'terminada' && fichas.at(-1)?.preguntas === 1)
    expect(turnos.map((t) => t.ia)).toEqual(['claude', 'claude'])
  })

  it('el avance con su modelo de Codex (D-252) abre con Codex aunque el proyecto tenga uno de Claude', async () => {
    const { c, alfa, turnos, fichas } = await armar('claude-haiku-5-5')
    await c.seguir(
      alfa,
      { nueva: true, texto: 'Avance solo: seguí…' },
      { arranque: AHORA, motivo: 'avance', paso: 'Ver', ia: 'codex', modelo: MODELO.id },
    )
    await hasta(() => fichas.at(-1)?.estado === 'terminada' && fichas.at(-1)?.preguntas === 1)
    expect(turnos.map((t) => t.ia)).toEqual(['codex', 'codex'])
  })

  it('el avance con un modelo de Claude no abre Codex aunque el proyecto tenga uno de Codex', async () => {
    const { c, alfa, turnos, fichas } = await armar()
    await c.seguir(
      alfa,
      { nueva: true, texto: 'Avance solo: seguí…' },
      { arranque: AHORA, motivo: 'avance', paso: 'Ver', ia: 'claude', modelo: 'claude-haiku-5-5' },
    )
    await hasta(() => fichas.at(-1)?.estado === 'terminada' && fichas.at(-1)?.preguntas === 1)
    expect(turnos.map((t) => t.ia)).toEqual(['claude', 'claude'])
  })

  it('el usuario, con el modelo de Codex elegido, sigue abriendo con Codex', async () => {
    const { c, alfa, turnos, fichas } = await armar()
    await c.seguir(alfa, { nueva: true, texto: 'Hola' })
    await hasta(() => fichas.at(-1)?.estado === 'terminada' && fichas.at(-1)?.preguntas === 1)
    expect(turnos[0]?.ia).toBe('codex')
  })
})
