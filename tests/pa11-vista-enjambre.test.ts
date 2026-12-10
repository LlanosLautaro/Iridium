// La vista previa del enjambre (En paralelo; pedido del 2026-12-09): antes de lanzarlo, el cartel muestra qué tomaría en
// cada proyecto y qué no, con su porqué. La arma el mismo motor que después toma, sin tomar ni gastar nada. Y el
// enjambre ya no queda frenado en silencio: una actualización de Iridium en camino no lo frena (al avance de siempre,
// sí), y Cerrar o Apagar al terminar armado se dice.
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { AjusteAvance, CandidatoEnjambre, UsoSuscripcion } from '../src/compartido/puente'
import { AvanceSolo, type CopiasDelAvance } from '../src/main/app/avance'
import {
  AJUSTE_AVANCE_INICIAL,
  type FrenteDelAvance,
  type PasoSolo,
  type RespuestasSolas,
  type RevisionSola,
} from '../src/main/core/avance'
import { ArchivoArranques } from '../src/main/infra/arranques'
import { datosDe, porQueNoVa, resumenDeLaVista } from '../src/renderer/secciones/proyectos/enjambre-textos'

const A_LAS_3 = new Date(2026, 11, 9, 15, 0).getTime()

let dir: string
beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'iridium-pa11-'))
})
afterEach(async () => {
  await rm(dir, { recursive: true, force: true })
})

const uso = (usado: number): UsoSuscripcion => ({
  cincoHoras: { usado, libera: A_LAS_3 + 3_600_000, agotada: false },
  semana: { usado: 20, libera: null, agotada: false },
  ritmo: null,
  leido: A_LAS_3,
})
const paso = (proyecto: string, extra: Partial<PasoSolo> = {}): PasoSolo => ({
  ruta: `C:\\P\\${proyecto}`,
  proyecto,
  frente: 'Galería',
  carpeta: 'galeria',
  texto: `Seguir ${proyecto}`,
  tamano: 'chico',
  linea: 9,
  enCurso: false,
  actualizado: A_LAS_3 - 86_400_000,
  ...extra,
})

let n = 0
function armar(o: {
  ajuste?: Partial<AjusteAvance>
  pasos?: PasoSolo[]
  bandeja?: RespuestasSolas[]
  revisiones?: RevisionSola[]
  usado?: number
  usadoEnIridium?: (ruta: string) => boolean
  apagados?: string[]
  quieto?: () => boolean
  esperaActualizar?: () => boolean
  copias?: CopiasDelAvance
  afuera?: string[]
  sesion?: boolean
}) {
  const trabajando = new Set<string>()
  const arrancados: string[] = []
  const usosLeidos: number[] = []
  const u = uso(o.usado ?? 5)
  const a = new AvanceSolo({
    // El avance solo apagado: la vista previa mira como el enjambre, que no espera «Cuándo».
    ajuste: async () => ({ ...AJUSTE_AVANCE_INICIAL, prendido: false, enjambre: 4, ...o.ajuste }),
    apagados: async () => ({ proyectos: o.apagados ?? [], frentes: [] }),
    usoActual: () => u,
    leerUso: async () => {
      usosLeidos.push(1)
      return u
    },
    bandeja: async () => o.bandeja ?? [],
    pasos: async () => o.pasos ?? [],
    revisiones: async () => o.revisiones ?? [],
    enMarcha: () => [...trabajando],
    ...(o.usadoEnIridium ? { usadoEnIridium: o.usadoEnIridium } : {}),
    sesionLista: async () => o.sesion ?? true,
    arrancar: async (lugar) => {
      arrancados.push(lugar)
      trabajando.add(lugar)
    },
    archivo: new ArchivoArranques(join(dir, `arranques-${++n}.json`)),
    segundosSinUsar: () => 0,
    ahora: () => A_LAS_3,
    ...(o.quieto ? { quieto: o.quieto } : {}),
    ...(o.esperaActualizar ? { esperaActualizar: o.esperaActualizar } : {}),
    ...(o.copias ? { copias: o.copias } : {}),
    ...(o.afuera ? { afuera: async () => o.afuera ?? [] } : {}),
  })
  return { a, arrancados, trabajando, usosLeidos }
}

const de = (v: { proyectos: { nombre: string; candidatos: CandidatoEnjambre[] }[] }, nombre: string) =>
  v.proyectos.find((p) => p.nombre === nombre)?.candidatos ?? []

describe('la vista previa del enjambre', () => {
  it('dice qué tomaría en cada proyecto, sin tomar nada ni leer el uso de nuevo', async () => {
    const m = armar({
      pasos: [paso('Beta'), paso('Alfa', { tamano: 'mediano' })],
      bandeja: [{ ruta: 'C:\\P\\Alfa', nombre: 'Alfa', preguntas: ['Q-3', 'Q-4'], desde: A_LAS_3 - 1000 }],
      revisiones: [
        {
          ruta: 'C:\\P\\Gamma',
          nombre: 'Gamma',
          ideas: ['T-9'],
          pasos: [],
          nucleo: [],
          sinPasos: [],
          sinLugar: [],
        },
      ],
      afuera: ['Zeta'],
    })
    const v = await m.a.vista()
    expect(v).toMatchObject({ freno: null, trabajando: 0, libre: 95, afuera: ['Zeta'] })
    // Por nombre de proyecto.
    expect(v.proyectos.map((p) => p.nombre)).toEqual(['Alfa', 'Beta', 'Gamma'])
    expect(de(v, 'Alfa')).toEqual([
      { que: 'Tus respuestas (Q-3, Q-4)', frente: null, tamano: 'chico', enCopia: false, motivo: null },
      { que: 'Seguir Alfa', frente: 'Galería', tamano: 'mediano', enCopia: false, motivo: null },
    ])
    expect(de(v, 'Gamma')).toEqual([
      {
        que: 'Revisar las ideas y los frentes',
        frente: null,
        tamano: 'chico',
        enCopia: false,
        motivo: null,
      },
    ])
    // Mirar no toma nada, no lanza el enjambre ni abre Claude Code para leer el uso.
    expect(m.arrancados).toEqual([])
    expect(m.usosLeidos).toEqual([])
    expect(m.a.estadoEnjambre().activo).toBe(false)
    expect(m.a.enjambreActivo).toBe(false)
  })

  it('lo que no toma lleva su porqué: apagado, lo usás, el tamaño, el uso y lo ya tomado', async () => {
    const m = armar({
      usado: 50,
      ajuste: { tamanos: ['chico', 'grande'] },
      pasos: [
        paso('Alfa'),
        paso('Beta'),
        paso('Gamma', { tamano: 'grande' }),
        paso('Delta', { tamano: 'mediano' }),
        paso('Eta'),
      ],
      // Sin Frentes en paralelo no hay copias: el proyecto que usás queda afuera entero.
      usadoEnIridium: (r) => r === 'C:\\P\\Alfa',
      apagados: ['C:\\P\\Beta'],
    })
    // Eta ya se tomó hace un rato y sigue sin hacer.
    await m.a.enjambre(true)
    await m.a.mirar()
    await m.a.enjambre(false)
    m.trabajando.clear()
    await m.a.mirar()
    expect(m.arrancados).toEqual(['C:\\P\\Eta'])
    const v = await m.a.vista()
    const motivo = (nombre: string) => de(v, nombre)[0]?.motivo
    // En el proyecto que usás, sin copias (no hay En paralelo en esta prueba), su paso no puede ir en una copia.
    expect(motivo('Alfa')).toBe('sin-toca')
    expect(motivo('Beta')).toBe('apagado')
    expect(de(v, 'Gamma')[0]).toMatchObject({
      motivo: 'uso',
      detalle: 'pide más de 70 % del período libre y hay 50 %',
    })
    expect(motivo('Delta')).toBe('tamano')
    expect(motivo('Eta')).toBe('reciente')
    expect(resumenDeLaVista(v)).toBe('No puede tomar nada: hay 5 cosas y ninguna puede ir ahora.')
  })

  it('en el proyecto que usás: sus frentes en copias, el Núcleo y tus respuestas esperan, y por qué una copia no puede', async () => {
    const frentes: FrenteDelAvance[] = [
      { clave: 'galeria', toca: ['src/galeria/'], choques: [] },
      { clave: 'avisos', toca: ['src/avisos/'], choques: [] },
      { clave: 'notas', toca: null, choques: [] },
      { clave: 'fotos', toca: ['src/fotos/'], choques: [] },
    ]
    const m = armar({
      pasos: [
        paso('Alfa'),
        paso('Alfa', { frente: 'Avisos', carpeta: 'avisos', texto: 'Sonar al terminar' }),
        paso('Alfa', { frente: 'Notas', carpeta: 'notas', texto: 'Anotar' }),
        paso('Alfa', { frente: 'Fotos', carpeta: 'fotos', texto: 'Ver las fotos' }),
        paso('Alfa', { frente: 'Núcleo', carpeta: '', texto: 'Ordenar', codigo: 'T-5' }),
      ],
      bandeja: [{ ruta: 'C:\\P\\Alfa', nombre: 'Alfa', preguntas: ['Q-3'], desde: A_LAS_3 - 1000 }],
      usadoEnIridium: () => true,
      copias: {
        frentes: async () => frentes,
        pueden: async () => new Set(['galeria']),
        motivos: async () =>
          new Map([['avisos', 'Hay cambios sin guardar en lo que toca el frente: haz Commit primero']]),
        abrir: async () => 'C:\\copias\\alfa\\galeria',
        cerrar: async () => {},
      },
    })
    const v = await m.a.vista()
    const c = (que: string) => de(v, 'Alfa').find((x) => x.que === que)
    expect(c('Seguir Alfa')).toMatchObject({ motivo: null, enCopia: true })
    expect(c('Sonar al terminar')).toMatchObject({
      motivo: 'copia',
      detalle: 'Hay cambios sin guardar en lo que toca el frente: haz Commit primero',
    })
    expect(c('Anotar')?.motivo).toBe('sin-toca')
    expect(c('Ver las fotos')?.motivo).toBe('copia')
    expect(c('Ordenar')?.motivo).toBe('nucleo')
    expect(c('Tus respuestas (Q-3)')?.motivo).toBe('usando')
    // Lo que toma va primero.
    expect(de(v, 'Alfa')[0]?.que).toBe('Seguir Alfa')
    expect(resumenDeLaVista(v)).toBe('Puede tomar 1 cosa en 1 proyecto; otras 5 no, con su porqué.')
    // Lo que dice el cartel de cada una.
    const texto = (que: string) => porQueNoVa(c(que) as CandidatoEnjambre)
    expect(texto('Sonar al terminar')).toBe(
      'no puede ir en una copia aparte: hay cambios sin guardar en lo que toca el frente: haz Commit primero',
    )
    expect(texto('Ordenar')).toContain('no es de un frente')
    expect(texto('Tus respuestas (Q-3)')).toContain('su carpeta no se toca')
    expect(datosDe(c('Seguir Alfa') as CandidatoEnjambre)).toBe('Galería · chico · en una copia')
    expect(datosDe(c('Anotar') as CandidatoEnjambre)).toBe('Notas · chico')
  })

  it('coincide con lo que el enjambre toma después', async () => {
    const m = armar({
      usado: 30,
      pasos: [paso('Alfa'), paso('Beta', { tamano: 'grande' }), paso('Gamma', { tamano: 'mediano' })],
      apagados: ['C:\\P\\Alfa'],
    })
    const v = await m.a.vista()
    const van = v.proyectos.filter((p) => p.candidatos.some((x) => !x.motivo)).map((p) => p.nombre)
    expect(van).toEqual(['Gamma'])
    await m.a.enjambre(true)
    await m.a.mirar()
    expect(m.arrancados).toEqual(['C:\\P\\Gamma'])
    // Mientras corre, la vista cuenta lo que trabaja y lo que le queda.
    const despues = await m.a.vista()
    expect(despues.trabajando).toBe(1)
    expect(de(despues, 'Gamma')[0]?.motivo).toBe('trabajando')
    m.trabajando.clear()
    await m.a.mirar()
    expect(de(await m.a.vista(), 'Gamma')[0]?.motivo).toBe('reciente')
  })

  it('dice lo que frena a todos: sin uso, sin la sesión de Claude, o Cerrar o Apagar al terminar', async () => {
    expect((await armar({ usado: 100, pasos: [paso('Alfa')] }).a.vista()).freno).toBe('sin-uso')
    expect((await armar({ sesion: false, pasos: [paso('Alfa')] }).a.vista()).freno).toBe('sin-sesion')
    expect((await armar({ quieto: () => true, pasos: [paso('Alfa')] }).a.vista()).freno).toBe('apagar')
    expect((await armar({ pasos: [] }).a.vista()).proyectos).toEqual([])
    expect(resumenDeLaVista(await armar({ pasos: [] }).a.vista())).toContain('Ningún proyecto tiene nada')
  })
})

describe('el enjambre no queda frenado en silencio', () => {
  it('una actualización de Iridium en camino frena al avance de siempre, no al enjambre', async () => {
    const m = armar({ ajuste: { prendido: true }, pasos: [paso('Alfa')], esperaActualizar: () => true })
    await m.a.mirar()
    expect(m.arrancados).toEqual([])
    await m.a.enjambre(true)
    await m.a.mirar()
    expect(m.arrancados).toEqual(['C:\\P\\Alfa'])
    expect(m.a.estadoEnjambre()).toMatchObject({ activo: true, trabajando: 1, freno: null })
  })

  it('con Cerrar o Apagar al terminar armado y una trabajando, sigue lanzado y dice por qué no toma más', async () => {
    let armado = false
    const m = armar({ pasos: [paso('Alfa'), paso('Beta')], ajuste: { enjambre: 1 }, quieto: () => armado })
    await m.a.enjambre(true)
    await m.a.mirar()
    expect(m.arrancados).toEqual(['C:\\P\\Alfa'])
    armado = true
    await m.a.mirar()
    expect(m.a.estadoEnjambre()).toMatchObject({ activo: true, trabajando: 1, freno: 'apagar' })
    m.trabajando.clear()
    await m.a.mirar()
    expect(m.a.estadoEnjambre()).toMatchObject({ activo: false, fin: { motivo: 'quieto', freno: 'apagar' } })
  })

  it('si una conversación termina mientras está mirando, mira otra vez al terminar y no espera al minuto', async () => {
    const m = armar({ pasos: [paso('Alfa'), paso('Beta')] })
    await m.a.enjambre(true)
    await m.a.mirar()
    expect(m.a.estadoEnjambre().trabajando).toBe(2)
    // Termina Alfa y empieza una mirada; antes de que acabe, termina Beta.
    m.trabajando.delete('C:\\P\\Alfa')
    const primera = m.a.alTerminarUna()
    m.trabajando.delete('C:\\P\\Beta')
    await m.a.alTerminarUna()
    await primera
    // La primera mirada solo vio terminar a Alfa: sin otra, el enjambre seguiría lanzado con Beta «trabajando».
    // La mirada que quedó pedida corre sola, sin que nadie más la pida.
    await expect.poll(() => m.a.estadoEnjambre().activo).toBe(false)
    expect(m.a.estadoEnjambre()).toMatchObject({ activo: false, fin: { motivo: 'listo', tomados: 2 } })
  })
})
