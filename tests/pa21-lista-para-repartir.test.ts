// PA-I21, primera parte (T-339, E-101): la lista de lo que Iridium podría repartir solo en un proyecto por encargos, y por
// qué no lo demás. Los documentos son de verdad, en una carpeta temporal; las conversaciones, de mentira. Se compara con
// lo que toma el avance solo en el mismo proyecto, y se asegura que pedir la lista no abre nada.
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { AjusteAvance, AvanceApagado, UsoSuscripcion } from '../src/compartido/puente'
import { AvanceSolo } from '../src/main/app/avance'
import { Documentos } from '../src/main/app/documentos'
import { Encargos, type ParaleloDeEncargos } from '../src/main/app/encargos'
import { pasosSolos, revisionDe } from '../src/main/app/mapa'
import { leerPreguntasAbiertas } from '../src/main/app/proyectos'
import { leerParaRepartir } from '../src/main/app/repartir'
import { AJUSTE_AVANCE_INICIAL, type AlDiaSolo, type RespuestasSolas } from '../src/main/core/avance'
import {
  type Borrador,
  type DatosEncargos,
  dejar,
  type Encargo,
  escribirEncargos,
  SIN_ENCARGOS,
} from '../src/main/core/encargos'
import type { CosaPorRepartir, ListaPorRepartir, MotivoRepartir } from '../src/main/core/repartir'
import { porQueNo } from '../src/main/core/repartir'
import { leerComentario } from '../src/main/core/revision/comentario'
import { ArchivoArranques } from '../src/main/infra/arranques'

const A_LAS_3 = new Date(2026, 11, 29, 15, 0).getTime()

let dir: string
let datos: string
beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'iridium-pa21-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-pa21-datos-'))
})
afterEach(async () => {
  for (const d of [dir, datos]) await rm(d, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 })
})

const escribir = async (relativa: string, texto: string) => {
  const archivo = join(dir, relativa)
  await mkdir(dirname(archivo), { recursive: true })
  await writeFile(archivo, texto)
}

interface FrenteDePrueba {
  estado?: string
  toca?: string
  fecha?: string
  ruta: string[]
}
/** Un proyecto en operación con estos frentes. */
async function proyecto(
  frentes: Record<string, FrenteDePrueba>,
  o: { preguntas?: string; trabajo?: string; hito?: string } = {},
): Promise<void> {
  const nombre = (c: string) => c.charAt(0).toUpperCase() + c.slice(1)
  await escribir('docs/README.md', '# Docs\n\n**Framework:** 2026-11-17\n')
  await escribir(
    'docs/estado.md',
    `# Estado\n\n## Hito actual\n${o.hito ?? '10 — Operación — en curso'}\n\n## Módulos\n| Frente | Tipo | Paso | Estado |\n|---|---|---|---|\n${Object.entries(
      frentes,
    )
      .map(
        ([c, f]) => `| ${nombre(c)} (\`modulos/${c}/estado.md\`) | sección | 7 | ${f.estado ?? 'en curso'} |`,
      )
      .join('\n')}\n\n## Preguntas abiertas\n${o.preguntas ?? ''}\n\n## Próximo paso\nSeguir.\n`,
  )
  for (const [c, f] of Object.entries(frentes))
    await escribir(
      `docs/modulos/${c}/estado.md`,
      `# Estado del módulo: ${nombre(c)}\n\n**Última actualización:** ${f.fecha ?? '2026-12-20'}\n${
        f.toca ? `**Toca:** ${f.toca}\n` : ''
      }\n## Ruta\n${f.ruta.join('\n')}\n`,
    )
  if (o.trabajo) await escribir('docs/trabajo.md', `# Trabajo\n\n${o.trabajo}`)
}

const uso = (usado: number): UsoSuscripcion => ({
  cincoHoras: { usado, libera: A_LAS_3 + 3_600_000, agotada: false },
  semana: { usado: 20, libera: null, agotada: false },
  ritmo: null,
  leido: A_LAS_3,
})

interface Opciones {
  ajuste?: Partial<AjusteAvance>
  usado?: number
  /** Las `Q-n` respondidas sin procesar. */
  respondidas?: string[]
  alDia?: AlDiaSolo | null
  apagados?: AvanceApagado
  afuera?: boolean
  quieto?: boolean
  esperaActualizar?: boolean
  sesion?: boolean
  enUso?: boolean
  segundosSinUsar?: number
  /** Otras conversaciones trabajando, abiertas por el usuario. */
  tuyas?: string[]
  /** El archivo de lo que tomó el avance solo. */
  arranques?: string
  encargos?: DatosEncargos
  aLaVez?: number
  hayUso?: boolean
  respondiendo?: string[]
  copias?: { proyecto: string; frente: string; carpeta: string }[]
  chatRespondiendo?: boolean
}

const comentarios = async () => {
  const { readdir } = await import('node:fs/promises')
  const carpeta = join(dir, 'docs', 'revision')
  const nombres = await readdir(carpeta).catch(() => [])
  const leidos = await Promise.all(
    nombres.map(async (n) => leerComentario(n, await readFile(join(carpeta, n), 'utf8'))),
  )
  return leidos.flatMap((c) => (c?.estado === 'abierto' ? [c] : []))
}

/** El mismo proyecto para el avance solo y para la lista. */
async function mundo(o: Opciones = {}) {
  const reloj = { ahora: A_LAS_3 }
  const abiertas: string[] = []
  const trabajando = new Set<string>(o.tuyas ?? [])
  const proyectoP = { ruta: dir, nombre: 'Alfa' }
  const documentos = await new Documentos().de(dir)
  const preguntas = await leerPreguntasAbiertas(dir)
  const respuestas: RespuestasSolas | null = o.respondidas?.length
    ? { ...proyectoP, preguntas: o.respondidas, desde: A_LAS_3 - 1000 }
    : null
  const usosLeidos: number[] = []
  const nada = { proyectos: [], frentes: [] }
  const comunes = {
    ajuste: async () => ({ ...AJUSTE_AVANCE_INICIAL, prendido: true, ...o.ajuste }),
    usoActual: () => uso(o.usado ?? 5),
    leerUso: async () => {
      usosLeidos.push(1)
      return uso(o.usado ?? 5)
    },
    enMarcha: () => [...trabajando],
    sesionLista: async () => o.sesion ?? true,
    segundosSinUsar: () => o.segundosSinUsar ?? 0,
    ahora: () => reloj.ahora,
    ...(o.quieto ? { quieto: () => true } : {}),
    ...(o.esperaActualizar ? { esperaActualizar: () => true } : {}),
    ...(o.enUso ? { usadoEnIridium: () => true } : {}),
  }
  const archivo = new ArchivoArranques(join(datos, o.arranques ?? 'arranques.json'))
  const avance = new AvanceSolo({
    ...comunes,
    apagados: async () => o.apagados ?? nada,
    bandeja: async () => (respuestas ? [respuestas] : []),
    pasos: async () => pasosSolos(documentos, preguntas, proyectoP),
    revisiones: async () => [revisionDe(documentos, proyectoP, preguntas, A_LAS_3)],
    alDia: async () => (o.alDia ? [o.alDia] : []),
    arrancar: async (lugar, _marca, texto) => {
      abiertas.push(texto ?? 'respuestas')
      trabajando.add(lugar)
    },
    archivo,
  })
  // El de la lista: como en Iridium, su proyecto está apagado para el avance solo y nada le llega por lo de siempre.
  const mandados: string[] = []
  const copiasAbiertas: string[] = []
  const deLaLista = new AvanceSolo({
    ...comunes,
    apagados: async () => ({ proyectos: [dir], frentes: [] }),
    bandeja: async () => [],
    pasos: async () => [],
    arrancar: async () => void mandados.push('avance'),
    archivo,
  })
  if (o.encargos) await writeFile(join(datos, 'encargos.json'), escribirEncargos(o.encargos))
  const nunca = (que: string) => async () => {
    copiasAbiertas.push(que)
    throw new Error(`no se tenía que ${que}`)
  }
  const encargos = new Encargos({
    datos,
    proyectos: async () => [dir],
    paralelo: {
      deQuien: () => undefined,
      de: async () => o.copias ?? [],
      abrirParaEncargo: nunca('abrir una copia'),
      juntarDeEncargo: nunca('juntar'),
      cerrarDeEncargo: nunca('cerrar una copia'),
    } as unknown as ParaleloDeEncargos,
    ocupada: (c) => (c === dir ? (o.chatRespondiendo ?? false) : (o.respondiendo ?? []).includes(c)),
    chatDe: () => null,
    mandar: async () => {
      mandados.push('frente')
      return true
    },
    detener: async () => {},
    despertar: async () => {
      mandados.push('chat')
      return true
    },
    aLaVez: async () => o.aLaVez ?? 4,
    otrosTrabajando: () => 0,
    hayUso: () => o.hayUso ?? true,
    ahora: () => A_LAS_3,
    paraRepartir: async () =>
      deLaLista.paraRepartir(
        leerParaRepartir({
          proyecto: proyectoP,
          tipo: 'app',
          documentos,
          preguntas,
          respuestas,
          comentarios: await comentarios(),
          alDia: o.alDia ?? null,
          apagados: o.apagados ?? nada,
          afuera: o.afuera ?? false,
          ahora: A_LAS_3,
        }),
      ),
  })
  const lista = async () => (await encargos.paraRepartir(dir)) as ListaPorRepartir
  return { avance, reloj, abiertas, trabajando, lista, encargos, mandados, copiasAbiertas, usosLeidos }
}

const entran = (l: ListaPorRepartir) => l.cosas.filter((c) => c.motivo === null).map((c) => c.que)
const la = (l: ListaPorRepartir, que: string): CosaPorRepartir => {
  const c = l.cosas.find((x) => x.que === que)
  if (!c) throw new Error(`«${que}» no está en la lista: ${l.cosas.map((x) => x.que).join(' · ')}`)
  return c
}
/** Su motivo, con las palabras que lee el usuario. */
const motivo = (l: ListaPorRepartir, que: string): [MotivoRepartir | null, string] => {
  const c = la(l, que)
  return [c.motivo, c.motivo ? porQueNo({ motivo: c.motivo, detalle: c.detalle ?? '' }) : '']
}

const borrador = (frente: string, mas: Partial<Borrador> = {}): Borrador => ({
  proyecto: dir,
  frente,
  titulo: `Lo de ${frente}`,
  lograr: 'Que ande.',
  sabe: '',
  comprobar: 'Se mira.',
  noTocar: '',
  cambia: [`src/${frente}`],
  trae: [],
  entrega: [],
  motor: false,
  tamano: 'chico',
  despuesDe: [],
  ...mas,
})
/** Los encargos de estos frentes, cada uno como se lo pide. */
function conEncargos(...cuales: [Borrador, Partial<Encargo>?][]): DatosEncargos {
  let d = SIN_ENCARGOS
  for (const [b, mas] of cuales) {
    const r = dejar(d, b, A_LAS_3 - 60_000)
    if (!r.ok) throw new Error(r.falta.join('. '))
    d = {
      ...r.datos,
      encargos: r.datos.encargos.map((e, i, t) => (i === t.length - 1 ? { ...e, ...mas } : e)),
    }
  }
  return d
}
const EN_MARCHA: Partial<Encargo> = { estado: 'trabajando', copia: 'C:\\copias\\uno' }

/** Todo lo que el avance solo toma, de a uno y sin que nada quede hecho, hasta que no le queda nada. */
async function loQueToma(m: Awaited<ReturnType<typeof mundo>>): Promise<string[]> {
  for (let i = 0; i < 30; i++) {
    const antes = m.abiertas.length
    await m.avance.mirar()
    if (m.abiertas.length === antes) break
    m.trabajando.clear()
    m.reloj.ahora += 60_000
  }
  return m.abiertas
}
/** Lo que entra en la lista, con las respuestas como una sola cosa: el avance solo las toma juntas. */
const comoLasToma = (l: ListaPorRepartir) => {
  const r = l.cosas.filter((c) => c.motivo === null)
  const cosas = r.filter((c) => c.tipo !== 'respuesta').map((c) => c.que)
  return [...(r.some((c) => c.tipo === 'respuesta') ? ['respuestas'] : []), ...cosas]
}

describe('elige lo mismo que el avance solo, y en el mismo orden', () => {
  const preguntas =
    '- **Q-4 — ¿Cuál?**\n  Tipo: decisión · Frente: Avisos\n  Opciones: A) Uno · B) Otro\n' +
    '- **Q-9 — ¿Qué color?**\n  Tipo: decisión\n  Opciones: A) Uno · B) Otro\n'
  const armar = () =>
    proyecto(
      {
        galeria: {
          ruta: [
            '- [x] Elegir (chico, sola)',
            '- [ ] Pegar imágenes (T-7, mediano, sola)',
            '  - [ ] Probar con una grande (chico, sola)',
            '- [ ] Ordenarlas (chico, sola)',
            '  - [ ] Por fecha (chico, sola)',
          ],
        },
        avisos: { fecha: '2026-11-02', ruta: ['- [ ] Sonar al terminar (chico, sola)'] },
        notas: { estado: 'hecho', ruta: ['- [ ] Buscar en todas (grande, sola)'] },
        colores: { ruta: ['- [ ] El tema claro (Q-9, chico, sola)', '- [ ] El contraste (mediano, sola)'] },
      },
      {
        preguntas,
        trabajo:
          '## T-7 — Pegar\nEstado: en curso · Frente: Galeria · Fecha: 2026-12-01\n\n' +
          '## T-20 — Limpiar lo viejo\nEstado: pendiente · Fecha: 2026-12-01 · Tamaño: chico, sola\n\n' +
          '## T-21 — Una idea\nEstado: nueva · Idea: usuario · Fecha: 2026-12-01\nContada.\n',
      },
    )
  const alDia = (): AlDiaSolo => ({
    ruta: dir,
    nombre: 'Alfa',
    novedades: [{ fecha: '2026-12-01', titulo: 'Una', texto: 'Algo.', soloSi: null }],
  })

  for (const [nombre, o] of Object.entries<Opciones>({
    'con todo libre': {},
    'con poco uso, lo grande no entra': { usado: 45 },
    'con casi nada, solo lo chico': { usado: 85 },
    'solo con lo mediano': { ajuste: { tamanos: ['mediano'] } },
    'dejando libre una parte': { ajuste: { libre: 50 } },
    'con un frente apagado': { apagados: { proyectos: [], frentes: [] } },
  }))
    it(nombre, async () => {
      await armar()
      await escribir('docs/respuestas/Q-4.md', '# Q-4 — ¿Cuál?\n\n**Respuesta:** A\n')
      const todo: Opciones = { ...o, respondidas: ['Q-4'], alDia: alDia() }
      if (nombre === 'con un frente apagado')
        todo.apagados = { proyectos: [], frentes: [{ ruta: dir, carpeta: 'avisos' }] }
      const lista = comoLasToma(await (await mundo(todo)).lista())
      const m = await mundo(todo)
      const toma = await loQueToma(m)
      expect(lista.length).toBeGreaterThan(0)
      expect(toma).toHaveLength(lista.length)
      for (const [i, que] of lista.entries())
        expect(toma[i]).toContain(
          {
            'Ponerse al día con el framework': 'Ponte al día',
            'Revisar las ideas y los frentes': 'revisión',
          }[que] ?? que,
        )
    })

  it('con las 12 horas de lo ya tomado y con lo que frena a todo, tampoco se aparta', async () => {
    await armar()
    const antes = await mundo({})
    await antes.avance.mirar()
    antes.trabajando.clear()
    // El mismo archivo: lo primero ya se tomó, y la lista empieza por lo que el avance toma después.
    const l = await (await mundo({})).lista()
    const m = await mundo({})
    await m.avance.mirar()
    expect(m.abiertas[0]).toContain(entran(l)[0])
    for (const o of [
      { ajuste: { prendido: false } },
      { ajuste: { horario: { desde: '23:00', hasta: '07:00' } } },
      { usado: 100 },
      { quieto: true },
      { esperaActualizar: true },
      { enUso: true },
      { sesion: false },
      { ajuste: { soloSinUsar: true } },
    ] satisfies Opciones[]) {
      const x = await mundo(o)
      await x.avance.mirar()
      expect(x.abiertas, JSON.stringify(o)).toEqual([])
      expect(entran(await x.lista()), JSON.stringify(o)).toEqual([])
    }
  })
})

describe('cada cosa dice qué es, su frente, su tamaño y de dónde sale', () => {
  it('un paso, una respuesta, un comentario y un trabajo del Núcleo', async () => {
    await proyecto(
      { galeria: { toca: '`src/galeria`', ruta: ['- [ ] Pegar imágenes (T-7, mediano, sola)'] } },
      {
        preguntas: '- **Q-4 — ¿Cuál?**\n  Tipo: decisión · Frente: Galeria\n  Opciones: A) Uno · B) Otro\n',
        trabajo: '## T-20 — Limpiar lo viejo\nEstado: pendiente · Fecha: 2026-12-01 · Tamaño: chico, sola\n',
      },
    )
    await escribir('docs/respuestas/Q-4.md', '# Q-4 — ¿Cuál?\n\n**Respuesta:** A\n')
    await escribir('docs/revision/R-3.md', comentario(3, 'abierto', 'src/galeria/Foto.tsx'))
    await escribir('docs/revision/R-5.md', comentario(5, 'abierto'))
    const l = await (await mundo({ respondidas: ['Q-4'] })).lista()
    expect(l.cosas).toEqual([
      expect.objectContaining({
        tipo: 'respuesta',
        que: 'Tu respuesta a Q-4',
        frente: 'Galeria',
        tamano: 'chico',
        de: 'docs/respuestas/Q-4.md',
      }),
      expect.objectContaining({
        tipo: 'comentario',
        que: 'Tu comentario R-3: Más grande',
        frente: 'Galeria',
        de: 'docs/revision/R-3.md',
      }),
      expect.objectContaining({ que: 'Tu comentario R-5: Más grande', frente: null }),
      expect.objectContaining({
        que: 'Limpiar lo viejo',
        frente: 'Núcleo',
        tamano: 'chico',
        de: 'docs/trabajo.md, línea 3',
      }),
      expect.objectContaining({
        que: 'Pegar imágenes',
        frente: 'Galeria',
        tamano: 'mediano',
        de: 'docs/modulos/galeria/estado.md, línea 7',
      }),
    ])
    expect(l.cosas.every((c) => c.motivo === null)).toBe(true)
  })
})

const comentario = (n: number, estado: string, archivo?: string) =>
  `# R-${n} — Más grande\n\n**Estado:** ${estado}\n${archivo ? `**Dónde:** \`${archivo}\`, línea 4\n` : ''}\n## Comentario\nMás grande\n`

describe('lo que dijo el usuario sale de la lista al procesarse', () => {
  it('una respuesta y un comentario', async () => {
    const q = '- **Q-4 — ¿Cuál?**\n  Tipo: decisión\n  Opciones: A) Uno · B) Otro\n'
    await proyecto({ galeria: { ruta: ['- [ ] Pegar (chico, sola)'] } }, { preguntas: q })
    await escribir('docs/respuestas/Q-4.md', '# Q-4 — ¿Cuál?\n\n**Respuesta:** A\n')
    await escribir('docs/revision/R-3.md', comentario(3, 'abierto'))
    expect(entran(await (await mundo({ respondidas: ['Q-4'] })).lista())).toEqual([
      'Tu respuesta a Q-4',
      'Tu comentario R-3: Más grande',
      'Pegar',
    ])
    await proyecto({ galeria: { ruta: ['- [ ] Pegar (chico, sola)'] } })
    await escribir('docs/revision/R-3.md', comentario(3, 'cerrado'))
    const l = await (await mundo({})).lista()
    expect(l.cosas.map((c) => c.que)).toEqual(['Pegar'])
  })
})

describe('por qué no, según los documentos', () => {
  it('espera una pregunta, una respuesta sin procesar, depende, va después, es tuyo o le falta algo', async () => {
    await proyecto(
      {
        galeria: {
          ruta: [
            '- [ ] Elegir el color (Q-9, chico, sola)',
            '- [ ] Elegir la forma (Q-4, chico, sola)',
            '- [ ] Pegar imágenes (mediano, sola)',
            '- [ ] Ordenarlas (chico, sola)',
            '  - [ ] Por fecha (chico, sola)',
            '- [ ] Venderlas (mediano, depende; cuando haya cuentas)',
            '- [ ] Mirarlas contigo (chico)',
            '- [ ] Medirlas (sola)',
          ],
        },
        avisos: { estado: 'en pausa', ruta: ['- [ ] Sonar (chico, sola)'] },
      },
      {
        preguntas:
          '- **Q-4 — ¿Cuál?**\n  Tipo: decisión\n  Opciones: A) Uno · B) Otro\n' +
          '- **Q-9 — ¿Color?**\n  Tipo: decisión\n  Opciones: A) Uno · B) Otro\n',
      },
    )
    await escribir('docs/respuestas/Q-4.md', '# Q-4 — ¿Cuál?\n\n**Respuesta:** A\n')
    const l = await (await mundo({ respondidas: ['Q-4'] })).lista()
    expect(motivo(l, 'Elegir el color')).toEqual(['pregunta', 'espera tu respuesta a Q-9'])
    expect(motivo(l, 'Elegir la forma')).toEqual([
      'respuesta',
      'espera a que la IA procese tu respuesta a Q-4',
    ])
    expect(la(l, 'Pegar imágenes').motivo).toBeNull()
    expect(motivo(l, 'Ordenarlas')).toEqual([
      'orden',
      'va después de «Pegar imágenes», que todavía no está hecho',
    ])
    // Una rama de un paso que espera su turno, espera con él.
    expect(motivo(l, 'Por fecha')[0]).toBe('orden')
    expect(motivo(l, 'Venderlas')).toEqual(['depende', 'depende de otra cosa: cuando haya cuentas'])
    expect(motivo(l, 'Mirarlas contigo')[0]).toBe('no-sola')
    expect(motivo(l, 'Medirlas')[0]).toBe('sin-tamano')
    expect(motivo(l, 'Sonar')).toEqual(['pausa', 'su frente está en pausa'])
  })

  it('lo que depende dice de qué, y si ya pasó lo dice', async () => {
    await proyecto(
      {
        galeria: {
          ruta: [
            '- [x] Pegar imágenes (GA-I1)',
            '- [ ] El río (mediano, depende; después de T-8)',
            '- [ ] El puente (mediano, depende; después de T-7)',
            '- [ ] Los dos (mediano, depende; después de T-7 y T-8)',
            '- [ ] El faro (mediano, depende; después de GA-I1)',
            '- [ ] La isla (mediano, depende)',
            '- [ ] La torre (después de T-8, chico, depende)',
            '- [ ] Las voces (mediano, depende; después de T-7 y cuando lleguen los sonidos del estudio)',
            '- [ ] El cañón (T-9, mediano, depende; cuando esté AR-I1)',
            '- [ ] La mina (mediano, depende; cuando esté AR-I2)',
            '- [ ] El muelle (mediano, depende; cuando el proyecto llegue al hito 5)',
          ],
        },
        armas: { ruta: ['- [x] El arco (AR-I1)', '- [ ] La flecha (AR-I2, chico, sola)'] },
      },
      {
        trabajo:
          '## T-7 — Las tablas\nEstado: hecho · Fecha: 2026-12-01\n\n' +
          '## T-8 — Guardar partidas\nEstado: pendiente · Fecha: 2026-12-01\n',
      },
    )
    const l = await (await mundo({})).lista()
    expect(motivo(l, 'El río')).toEqual([
      'depende',
      'depende de otra cosa: después de T-8 «Guardar partidas»',
    ])
    expect(motivo(l, 'El puente')).toEqual([
      'ya-paso',
      'lo que esperaba ya no lo frena: después de T-7 «Las tablas» (ya hecho). Falta que la IA lo anote en su ruta',
    ])
    expect(motivo(l, 'Los dos')[0]).toBe('depende')
    expect(motivo(l, 'El faro')[0]).toBe('ya-paso')
    expect(motivo(l, 'La isla')).toEqual([
      'depende',
      'está anotado que depende de otra cosa, sin decir aparte de cuál',
    ])
    expect(motivo(l, 'El muelle')[0]).toBe('ya-paso')
    // Lo que espera, escrito antes de la marca.
    expect(motivo(l, 'La torre')).toEqual([
      'depende',
      'depende de otra cosa: después de T-8 «Guardar partidas»',
    ])
    // Con otra cosa al lado, no se sabe si ya pasó todo: dice lo que ya está.
    expect(motivo(l, 'Las voces')).toEqual([
      'sin-saber',
      'puede que todavía espere algo, y eso Iridium no lo puede comprobar: después de T-7 «Las tablas» (ya hecho) y cuando lleguen los sonidos del estudio',
    ])
    // La iteración de otro frente.
    expect(motivo(l, 'El cañón')[0]).toBe('ya-paso')
    expect(motivo(l, 'La mina')).toEqual(['depende', 'depende de otra cosa: cuando esté AR-I2 «La flecha»'])
  })

  it('antes de operación: el visto bueno es tuyo, y construir espera su hito', async () => {
    await proyecto(
      { galeria: { ruta: ['- [ ] Construir la galería (mediano, sola)'] } },
      {
        hito: '4 — UX — en curso\n\n## Progreso de hitos\n| # | Hito | Estado | Documento |\n|---|---|---|---|\n| 4 | UX | en curso | `04-ux.md` |',
      },
    )
    await escribir(
      'docs/04-ux.md',
      '# UX\n\n## Ruta\n- [ ] Las pantallas (chico, sola)\n- [ ] El visto bueno del portón (chico, sola)\n',
    )
    const l = await (await mundo({})).lista()
    expect(la(l, 'Las pantallas (hito 4)').motivo).toBeNull()
    expect(motivo(l, 'El visto bueno del portón (hito 4)')).toEqual([
      'visto-bueno',
      'es tu visto bueno: lo das tú',
    ])
    expect(motivo(l, 'Construir la galería')).toEqual([
      'hito',
      'todavía no le toca: construye, y eso empieza en el hito 7',
    ])
  })
})

describe('por qué no, según los encargos', () => {
  const dos = (galeria = '`src/galeria`', avisos = '`src/avisos`') =>
    proyecto({
      galeria: { toca: galeria, ruta: ['- [ ] Pegar imágenes (chico, sola)'] },
      avisos: { toca: avisos, ruta: ['- [ ] Sonar (chico, sola)'] },
    })

  it('su frente ya tiene uno; el otro frente sigue pudiendo', async () => {
    await dos()
    const l = await (await mundo({ encargos: conEncargos([borrador('galeria')]) })).lista()
    expect(motivo(l, 'Pegar imágenes')).toEqual([
      'encargo',
      'ya tiene un encargo abierto: E-1 «Lo de galeria»',
    ])
    expect(la(l, 'Sonar').motivo).toBeNull()
  })

  it('falló dos veces, o lo detuviste', async () => {
    await dos()
    const falla = conEncargos(
      [borrador('galeria'), { estado: 'frenado', frenadoPor: 'error', frenos: 2 }],
      [borrador('avisos'), { estado: 'frenado', frenadoPor: 'usuario', frenos: 0 }],
    )
    const l = await (await mundo({ encargos: falla })).lista()
    expect(motivo(l, 'Pegar imágenes')).toEqual([
      'fallo',
      'su encargo falló dos veces y no se intenta otra vez: E-1 «Lo de galeria»',
    ])
    expect(motivo(l, 'Sonar')).toEqual(['detenido', 'detuviste su encargo: E-2 «Lo de avisos»'])
  })

  it('choca con lo que trabaja solo en lo que no se mezcla; compartir código no frena', async () => {
    const nivel = '`Content/Mapa.umap`'
    const trabaja = (cambia: string[]) => conEncargos([borrador('galeria', { cambia }), EN_MARCHA])
    await dos('`src/galeria`', nivel)
    const l = await (await mundo({ encargos: trabaja(['Content/Mapa.umap']) })).lista()
    expect(motivo(l, 'Sonar')).toEqual([
      'choca',
      'se pisaría con E-1 «Lo de galeria»: los dos cambian Content/Mapa.umap, que no se puede mezclar',
    ])
    await dos('`src/galeria`', '`src/comun`')
    expect(la(await (await mundo({ encargos: trabaja(['src/comun']) })).lista(), 'Sonar').motivo).toBeNull()
    // En la cola todavía no pisa a nadie.
    await dos('`src/galeria`', nivel)
    const enCola = conEncargos([borrador('galeria', { cambia: ['Content/Mapa.umap'] })])
    expect(la(await (await mundo({ encargos: enCola })).lista(), 'Sonar').motivo).toBeNull()
  })

  it('no dice qué toca y ya trabaja otro', async () => {
    await proyecto({
      galeria: { toca: '`src/galeria`', ruta: ['- [ ] Pegar imágenes (chico, sola)'] },
      avisos: { ruta: ['- [ ] Sonar (chico, sola)'] },
    })
    const l = await (await mundo({ encargos: conEncargos([borrador('galeria'), EN_MARCHA]) })).lista()
    const porque = [
      'sin-toca',
      'su frente no dice qué archivos toca, y podría pisarse con un encargo sin terminar: E-1 «Lo de galeria»',
    ]
    expect(motivo(l, 'Sonar')).toEqual(porque)
    // Detenido, nadie trabaja, pero lo que cambió sigue en su copia.
    const detenido = conEncargos([
      borrador('galeria'),
      { ...EN_MARCHA, estado: 'frenado', frenadoPor: 'usuario' },
    ])
    expect(motivo(await (await mundo({ encargos: detenido })).lista(), 'Sonar')).toEqual(porque)
    expect(la(await (await mundo({ encargos: SIN_ENCARGOS })).lista(), 'Sonar').motivo).toBeNull()
  })

  it('una respuesta espera la carpeta que tiene un frente; un comentario que nombra un encargo ya lo tiene', async () => {
    await dos()
    await escribir('docs/revision/R-3.md', comentario(3, 'abierto'))
    await escribir('docs/revision/R-31.md', comentario(31, 'abierto'))
    const d = conEncargos([borrador('galeria', { lograr: 'Lo de R-3.' }), EN_MARCHA])
    const l = await (await mundo({ encargos: d })).lista()
    expect(motivo(l, 'Tu comentario R-3: Más grande')[0]).toBe('encargo')
    expect(la(l, 'Tu comentario R-31: Más grande').motivo).toBeNull()
    const conCarpeta: DatosEncargos = {
      ...d,
      turnos: [{ que: 'carpeta', proyecto: dir, encargo: 'E-1', desde: A_LAS_3, paso: 'dado' }],
    }
    expect(
      motivo(await (await mundo({ encargos: conCarpeta })).lista(), 'Tu comentario R-31: Más grande'),
    ).toEqual(['carpeta', 'espera a que E-1 «Lo de galeria» deje libre la carpeta del proyecto'])
  })

  it('su frente trabaja en una copia abierta por otro lado', async () => {
    await dos()
    const copias = [{ proyecto: dir, frente: 'avisos', carpeta: 'C:\\copias\\avisos' }]
    expect(motivo(await (await mundo({ copias })).lista(), 'Sonar')[0]).toBe('copia-abierta')
  })
})

describe('lo que frena a todo, y el uso', () => {
  const uno = () =>
    proyecto(
      { galeria: { ruta: ['- [ ] Pegar imágenes (grande, sola)', '- [ ] Elegir (Q-9, chico, sola)'] } },
      { preguntas: '- **Q-9 — ¿Color?**\n  Tipo: decisión\n  Opciones: A) Uno · B) Otro\n' },
    )
  const casos: [string, Opciones, MotivoRepartir, RegExp][] = [
    ['el avance solo apagado', { ajuste: { prendido: false } }, 'apagado', /apagado en Ajustes/],
    [
      'el horario',
      { ajuste: { horario: { desde: '23:00', hasta: '07:00' } } },
      'horario',
      /horario que elegiste \(de 23:00 a 07:00\)/,
    ],
    ['sin uso', { usado: 100 }, 'sin-uso', /no queda uso/],
    [
      'lo que deja libre se lo lleva todo',
      { usado: 40, ajuste: { libre: 60 } },
      'sin-uso',
      /lo que dejas libre/,
    ],
    ['la IA se quedó sin uso', { hayUso: false }, 'sin-uso', /no queda uso/],
    ['apagar al terminar', { quieto: true }, 'apagar', /apagar la PC/],
    ['una versión nueva', { esperaActualizar: true }, 'actualizar', /versión nueva/],
    ['usas el proyecto', { enUso: true }, 'en-uso', /menos de 10 minutos/],
    ['usado fuera de Iridium', { afuera: true }, 'afuera', /fuera de Iridium/],
    ['usas Iridium', { ajuste: { soloSinUsar: true } }, 'usando-iridium', /estás usando Iridium/],
    [
      'trabaja una tuya',
      { ajuste: { soloSinUsar: true }, segundosSinUsar: 9999, tuyas: ['C:\\P\\Beta'] },
      'tuyas',
      /abriste tú/,
    ],
    ['sin sesión', { sesion: false }, 'sin-sesion', /iniciar sesión/],
    ['sin lugar', { aLaVez: 0 }, 'lleno', /todas las IA/],
    ['la cola frenada', { encargos: { ...SIN_ENCARGOS, frenadas: [] } }, 'frenada', /Frenar todo/],
  ]
  for (const [nombre, o, espera, palabras] of casos)
    it(nombre, async () => {
      await uno()
      if (espera === 'frenada') o.encargos = { ...SIN_ENCARGOS, frenadas: [dir] }
      const l = await (await mundo(o)).lista()
      expect(l.freno?.motivo).toBe(espera)
      expect(motivo(l, 'Pegar imágenes')[0]).toBe(espera)
      expect(motivo(l, 'Pegar imágenes')[1]).toMatch(palabras)
      // Lo que ya esperaba otra cosa dice la suya.
      expect(motivo(l, 'Elegir')[0]).toBe('pregunta')
    })

  it('usar el proyecto no tapa otro freno: pedir la lista en el chat ya cuenta como usarlo', async () => {
    await uno()
    for (const [o, espera] of [
      [{ usado: 100 }, 'sin-uso'],
      [{ hayUso: false }, 'sin-uso'],
      [{ aLaVez: 0 }, 'lleno'],
      [{ sesion: false }, 'sin-sesion'],
    ] as const)
      expect((await (await mundo({ ...o, enUso: true })).lista()).freno?.motivo).toBe(espera)
  })

  it('no entra en el uso que queda, no es de un tamaño elegido, o se intentó hace poco', async () => {
    await uno()
    expect(motivo(await (await mundo({ usado: 50 })).lista(), 'Pegar imágenes')).toEqual([
      'uso',
      'no entra en el uso que queda: pide más de 70 % libre y hay 50 %',
    ])
    expect(motivo(await (await mundo({ ajuste: { tamanos: ['chico'] } })).lista(), 'Pegar imágenes')[0]).toBe(
      'tamano',
    )
    const m = await mundo({})
    await m.avance.mirar()
    expect(m.abiertas).toHaveLength(1)
    expect(motivo(await (await mundo({})).lista(), 'Pegar imágenes')[0]).toBe('reciente')
  })

  it('apagado por el usuario en ese frente', async () => {
    await uno()
    const apagados = { proyectos: [], frentes: [{ ruta: dir, carpeta: 'galeria' }] }
    expect(motivo(await (await mundo({ apagados })).lista(), 'Pegar imágenes')[0]).toBe('apagado-aca')
  })
})

describe('solo mira', () => {
  it('con la lista llena no abre ninguna IA, ninguna copia ni ningún encargo, aunque se pida muchas veces', async () => {
    await proyecto({
      galeria: { ruta: ['- [ ] Pegar imágenes (chico, sola)'] },
      avisos: { ruta: ['- [ ] Sonar (mediano, sola)'] },
    })
    await escribir('docs/revision/R-3.md', comentario(3, 'abierto'))
    const m = await mundo({ chatRespondiendo: true })
    for (let i = 0; i < 5; i++) {
      const r = await m.encargos.paraIa(dir, 'frentes_ver', { repartir: true })
      expect(r.ok).toBe(true)
      expect(r.texto).toContain(
        '1. «Tu comentario R-3: Más grande» (sin frente, chico; de docs/revision/R-3.md)',
      )
      expect(r.texto).toMatch(/no reparte[\s\S]*no dejes un encargo|tampoco dejes un encargo/)
    }
    await m.encargos.mirar()
    expect(entran(await m.lista())).toHaveLength(3)
    expect(m.mandados).toEqual([])
    expect(m.copiasAbiertas).toEqual([])
    expect(m.usosLeidos).toEqual([])
    expect((await m.encargos.datos()).encargos).toEqual([])
    expect(await readFile(join(datos, 'arranques.json'), 'utf8').catch(() => null)).toBeNull()
  })

  it('sin `repartir`, `frentes_ver` dice lo de siempre; y sin trabajar por encargos no hay lista', async () => {
    await proyecto({ galeria: { ruta: ['- [ ] Pegar imágenes (chico, sola)'] } })
    const m = await mundo({})
    expect((await m.encargos.paraIa(dir, 'frentes_ver', {})).texto).toMatch(/^No hay encargos abiertos\./)
    expect(await m.encargos.paraRepartir('C:\\P\\Otro')).toBeNull()
    expect((await m.encargos.paraIa('C:\\P\\Otro', 'frentes_ver', { repartir: true })).ok).toBe(false)
  })
})
