// PA-I1: el avance solo con varios pasos a la vez (frente En paralelo, D-226, D-229). Las condiciones con «A la vez» y
// «Solo cuando no uso Iridium», las reservas, el proyecto que se usa en Iridium y `AvanceSolo` con un reloj falso y
// `arranques.json` en una carpeta temporal: Alfa abierta en pantalla, Beta y Gamma con pasos `sola`.
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { AjusteAvance, UsoSuscripcion } from '../src/compartido/puente'
import { AvanceSolo, type DependenciasAvance } from '../src/main/app/avance'
import { IaOcupada } from '../src/main/app/conversacion'
import {
  AJUSTE_AVANCE_INICIAL,
  elegirPaso,
  type PasoSolo,
  puedeMirar,
  reservado,
} from '../src/main/core/avance'
import { USADO_EN_IRIDIUM_MS, UsoDeIridium } from '../src/main/core/uso-iridium'
import { ArchivoArranques } from '../src/main/infra/arranques'
import { AjusteAvance as EsquemaAvance } from '../src/main/infra/config'

const MIN = 60_000
const HORA = 60 * MIN
const A_LAS_3 = new Date(2026, 11, 2, 15, 0).getTime()
/** Lo aprobado en D-226: dos a la vez, también mientras se usa Iridium. */
const paralelo: AjusteAvance = { ...AJUSTE_AVANCE_INICIAL, prendido: true }

const uso = (periodo: number): UsoSuscripcion => ({
  cincoHoras: { usado: periodo, libera: A_LAS_3 + 2 * HORA, agotada: false },
  semana: { usado: 30, libera: null, agotada: false },
  ritmo: null,
  leido: A_LAS_3,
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
  actualizado: A_LAS_3 - 24 * HORA,
  ...cambio,
})

describe('los ajustes nuevos (PA-1, D-229 › 5)', () => {
  it('de entrada, 2 a la vez y también mientras se usa Iridium; un config.json de antes los toma así', () => {
    expect(AJUSTE_AVANCE_INICIAL).toMatchObject({ aLaVez: 2, soloSinUsar: false })
    const viejo = EsquemaAvance.parse({
      prendido: true,
      horario: null,
      minutosSinUsar: 15,
      libre: 5,
      semana: 80,
      tamanos: ['chico'],
    })
    // Lo que ya tenía queda como estaba: solo se suman los dos nuevos.
    expect(viejo).toEqual({
      prendido: true,
      horario: null,
      minutosSinUsar: 15,
      libre: 5,
      semana: 80,
      tamanos: ['chico'],
      aLaVez: 2,
      soloSinUsar: false,
      // Frentes en paralelo (D-274 › 7): prendido si falta.
      frentesEnParalelo: true,
      nuevosApagados: false,
      // Con qué modelo (D-252): el de Claude de cada proyecto, como antes.
      modelo: null,
      // El tope del enjambre (D-284): 4 si falta.
      enjambre: 4,
    })
    // El `ia` de D-244 se ignora: «la IA de cada proyecto» queda como el de Claude de cada proyecto.
    expect(EsquemaAvance.parse({ ...viejo, ia: 'proyecto' }).modelo).toBeNull()
    // Fuera de 1 a 4 no vale (la ventana vuelve al anterior).
    expect(EsquemaAvance.safeParse({ ...viejo, aLaVez: 5 }).success).toBe(false)
    expect(EsquemaAvance.safeParse({ ...viejo, aLaVez: 0 }).success).toBe(false)
  })
})

describe('las condiciones con varios a la vez (D-229 › 2)', () => {
  const base = {
    ajuste: paralelo,
    ahora: A_LAS_3,
    segundosSinUsar: 0,
    enCursoSuyos: 0,
    trabajandoTuyas: 0,
    uso: uso(10),
  }
  it('con 0 o 1 en marcha mira; con 2 (A la vez), no', () => {
    expect(puedeMirar(base)).toBe(true)
    expect(puedeMirar({ ...base, enCursoSuyos: 1 })).toBe(true)
    expect(puedeMirar({ ...base, enCursoSuyos: 2 })).toBe(false)
    expect(puedeMirar({ ...base, ajuste: { ...paralelo, aLaVez: 4 }, enCursoSuyos: 3 })).toBe(true)
  })
  it('apagado «Solo cuando no uso Iridium»: con el usuario delante y su IA trabajando, mira igual', () => {
    expect(puedeMirar({ ...base, segundosSinUsar: 0, trabajandoTuyas: 3 })).toBe(true)
  })
  it('prendido: vuelve a pedir los minutos sin usar y ninguna sesión del usuario', () => {
    const solo = { ...base, ajuste: { ...paralelo, soloSinUsar: true } }
    expect(puedeMirar(solo)).toBe(false)
    expect(puedeMirar({ ...solo, segundosSinUsar: 11 * 60 })).toBe(true)
    expect(puedeMirar({ ...solo, segundosSinUsar: 11 * 60, trabajandoTuyas: 1 })).toBe(false)
  })
})

describe('las reservas (D-229 › 3)', () => {
  it('chico 10, mediano 40, grande 70', () => {
    expect(reservado([])).toBe(0)
    expect(reservado(['chico', 'chico'])).toBe(20)
    expect(reservado(['grande', 'mediano'])).toBe(110)
  })
  it('con dos chicos en marcha entra un mediano; con un grande, no', () => {
    const mediano = [paso('Gamma', { tamano: 'mediano' })]
    const elegir = (libre: number) => elegirPaso([], mediano, libre, paralelo, new Set())
    expect(elegir(100 - reservado(['chico', 'chico']))).not.toBeNull()
    expect(elegir(100 - reservado(['grande']))).toBeNull()
  })
})

describe('el proyecto que usás en Iridium (D-229 › 4)', () => {
  it('el abierto en pantalla cuenta 10 minutos desde la última vez que se tocó Iridium', () => {
    const u = new UsoDeIridium(A_LAS_3)
    u.abrir('Alfa', A_LAS_3)
    expect(u.usadoEnIridium('Alfa', A_LAS_3 + USADO_EN_IRIDIUM_MS - 1)).toBe(true)
    expect(u.usadoEnIridium('Alfa', A_LAS_3 + USADO_EN_IRIDIUM_MS)).toBe(false)
    // Tocar el teclado con Alfa abierta lo renueva.
    u.marcar(A_LAS_3 + 5 * MIN)
    expect(u.usadoEnIridium('Alfa', A_LAS_3 + 14 * MIN)).toBe(true)
    expect(u.usadoEnIridium('Beta', A_LAS_3 + 5 * MIN)).toBe(false)
  })
  it('en Inicio (ningún proyecto abierto) tocar Iridium no aparta ninguno; el que dejaste se libera a los 10 minutos', () => {
    const u = new UsoDeIridium(A_LAS_3)
    u.abrir('Alfa', A_LAS_3)
    u.abrir(null, A_LAS_3 + MIN)
    u.marcar(A_LAS_3 + 9 * MIN)
    expect(u.usadoEnIridium('Alfa', A_LAS_3 + 11 * MIN)).toBe(false)
    expect(u.segundosSinUsar(A_LAS_3 + 9 * MIN)).toBe(0)
  })
})

describe('AvanceSolo con varios a la vez (D-229 › 1)', () => {
  let dir: string
  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'iridium-paralelo-'))
  })
  afterEach(async () => {
    await rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 })
  })

  function armar(cambio: Partial<DependenciasAvance> = {}) {
    let ahora = A_LAS_3
    let usado = 10
    const trabajando = new Set<string>()
    const usados = new Set(['C:\\P\\Alfa'])
    const arrancados: string[] = []
    const archivo = new ArchivoArranques(join(dir, 'arranques.json'))
    const a = new AvanceSolo({
      ajuste: async () => paralelo,
      apagados: async () => ({ proyectos: [], frentes: [] }),
      usoActual: () => uso(usado),
      leerUso: async () => uso(usado),
      bandeja: async () => [],
      pasos: async () => [paso('Alfa'), paso('Beta'), paso('Gamma')],
      enMarcha: () => [...trabajando],
      usadoEnIridium: (ruta) => usados.has(ruta),
      sesionLista: async () => true,
      arrancar: async (ruta) => {
        arrancados.push(ruta.replace('C:\\P\\', ''))
        trabajando.add(ruta)
      },
      archivo,
      // El usuario está delante: con «Solo cuando no uso Iridium» apagado, no frena.
      segundosSinUsar: () => 0,
      ahora: () => ahora,
      ...cambio,
    })
    return {
      a,
      archivo,
      arrancados,
      trabajando,
      usados,
      pasar: (ms: number) => {
        ahora += ms
      },
      gastar: (n: number) => {
        usado += n
      },
    }
  }

  it('con Alfa en uso: toma Beta, a la mirada siguiente Gamma, nunca Alfa; con dos en marcha, nada más', async () => {
    const { a, arrancados, pasar } = armar()
    await a.mirar()
    // De a uno por mirada: el segundo, con el uso leído de nuevo, un minuto después.
    expect(arrancados).toEqual(['Beta'])
    pasar(MIN)
    await a.mirar()
    expect(arrancados).toEqual(['Beta', 'Gamma'])
    pasar(MIN)
    await a.mirar()
    expect(arrancados).toEqual(['Beta', 'Gamma'])
  })

  it('mientras el usuario trabaja con su IA en otro proyecto, igual toma', async () => {
    const { a, arrancados, trabajando } = armar()
    trabajando.add('C:\\P\\Delta')
    await a.mirar()
    expect(arrancados).toEqual(['Beta'])
  })

  it('nunca toma un proyecto con una sesión en marcha (la del usuario tampoco)', async () => {
    const { a, arrancados, trabajando, usados, pasar } = armar()
    usados.clear()
    trabajando.add('C:\\P\\Alfa')
    await a.mirar()
    pasar(MIN)
    await a.mirar()
    expect(arrancados).toEqual(['Beta', 'Gamma'])
  })

  it('al terminar uno anota su uso y deja lugar para otro; el que usás sigue apartado', async () => {
    const { a, archivo, arrancados, trabajando, gastar, pasar, usados } = armar({
      pasos: async () => [paso('Alfa'), paso('Beta'), paso('Gamma'), paso('Delta')],
    })
    await a.mirar()
    pasar(MIN)
    await a.mirar()
    gastar(8)
    trabajando.delete('C:\\P\\Beta')
    pasar(MIN)
    await a.mirar()
    const { momentos } = await archivo.leer()
    const beta = momentos.find((m) => m.proyecto?.nombre === 'Beta')
    expect(beta?.uso).toEqual({ antes: { periodo: 10, semana: 30 }, despues: { periodo: 18, semana: 30 } })
    expect(arrancados).toEqual(['Beta', 'Gamma', 'Delta'])
    // Alfa recién cuando el usuario la deja.
    usados.clear()
    trabajando.clear()
    pasar(MIN)
    await a.mirar()
    expect(arrancados).toEqual(['Beta', 'Gamma', 'Delta', 'Alfa'])
  })

  it('las reservas: con un grande en marcha, un mediano espera a que termine', async () => {
    const { a, arrancados, trabajando, pasar } = armar({
      usoActual: () => uso(0),
      leerUso: async () => uso(0),
      pasos: async () => [paso('Beta', { tamano: 'grande' }), paso('Gamma', { tamano: 'mediano' })],
    })
    // Con el período casi entero entra el grande.
    await a.mirar()
    pasar(MIN)
    await a.mirar()
    expect(arrancados).toEqual(['Beta'])
    trabajando.clear()
    pasar(MIN)
    await a.mirar()
    expect(arrancados).toEqual(['Beta', 'Gamma'])
  })

  it('con 1 a la vez y «Solo cuando no uso Iridium», como antes: con el usuario delante no toma nada', async () => {
    const comoAntes = { ...paralelo, aLaVez: 1, soloSinUsar: true }
    const delante = armar({ ajuste: async () => comoAntes })
    await delante.a.mirar()
    expect(delante.arrancados).toEqual([])
    const sinUsar = armar({ ajuste: async () => comoAntes, segundosSinUsar: () => 20 * 60 })
    await sinUsar.a.mirar()
    sinUsar.pasar(MIN)
    await sinUsar.a.mirar()
    expect(sinUsar.arrancados).toEqual(['Beta'])
  })

  it('si la carpeta se ocupa mientras lee el uso, no abre nada ahí y lo toma cuando se libera', async () => {
    const h = armar({
      pasos: async () => [paso('Beta')],
      leerUso: async () => {
        if (h.arrancados.length === 0 && !soltada) h.trabajando.add('C:\\P\\Beta')
        return uso(10)
      },
    })
    let soltada = false
    await h.a.mirar()
    expect(h.arrancados).toEqual([])
    expect((await h.archivo.leer()).momentos).toEqual([])
    soltada = true
    h.trabajando.clear()
    h.pasar(MIN)
    await h.a.mirar()
    expect(h.arrancados).toEqual(['Beta'])
  })

  it('si la conversación no se pudo abrir porque la IA ya trabajaba, no queda ni tomado ni fallado', async () => {
    let ocupada = true
    const abiertos: string[] = []
    const { a, archivo, pasar } = armar({
      pasos: async () => [paso('Beta')],
      arrancar: async (ruta) => {
        if (ocupada) throw new IaOcupada()
        abiertos.push(ruta)
      },
    })
    await a.mirar()
    expect((await archivo.leer()).momentos).toEqual([])
    ocupada = false
    pasar(MIN)
    await a.mirar()
    expect(abiertos).toEqual(['C:\\P\\Beta'])
  })

  it('una sesión sin uso marca la suya aunque haya otra en marcha (D-194)', async () => {
    const { a, archivo, trabajando, pasar } = armar()
    await a.mirar()
    pasar(MIN)
    await a.mirar()
    trabajando.delete('C:\\P\\Gamma')
    a.sinUso('C:\\P\\Gamma', A_LAS_3 + HORA)
    await expect
      .poll(async () => (await archivo.leer()).momentos.map((m) => [m.proyecto?.nombre, m.agotado]), {
        timeout: 15_000,
      })
      .toEqual([
        ['Beta', undefined],
        ['Gamma', true],
      ])
  })
})

describe('los casos raros (paso 8)', () => {
  let dir: string
  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'iridium-paralelo-raros-'))
  })
  afterEach(async () => {
    await rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 })
  })

  function armar(cambio: Partial<DependenciasAvance> = {}) {
    let ahora = A_LAS_3
    let ajuste = paralelo
    let proyectos = ['Beta', 'Gamma', 'Delta']
    const trabajando = new Set<string>()
    const usados = new Set<string>()
    const arrancados: string[] = []
    const registro: string[] = []
    const archivo = new ArchivoArranques(join(dir, 'arranques.json'))
    const a = new AvanceSolo({
      ajuste: async () => ajuste,
      apagados: async () => ({ proyectos: [], frentes: [] }),
      usoActual: () => uso(10),
      leerUso: async () => uso(10),
      bandeja: async () => [],
      pasos: async () => proyectos.map((p) => paso(p)),
      enMarcha: () => [...trabajando],
      usadoEnIridium: (ruta) => usados.has(ruta),
      sesionLista: async () => true,
      arrancar: async (ruta) => {
        arrancados.push(ruta.replace('C:\\P\\', ''))
        trabajando.add(ruta)
      },
      archivo,
      segundosSinUsar: () => 0,
      registrar: (t) => registro.push(t),
      ahora: () => ahora,
      ...cambio,
    })
    const mirar = async () => {
      await a.mirar()
      ahora += MIN
    }
    return {
      a,
      archivo,
      arrancados,
      registro,
      trabajando,
      usados,
      mirar,
      ajustar: (c: Partial<AjusteAvance>) => {
        ajuste = { ...ajuste, ...c }
      },
      archivar: (nombre: string) => {
        proyectos = proyectos.filter((p) => p !== nombre)
      },
    }
  }

  it('«A la vez» bajado de 2 a 1 con dos en marcha: no toma otro hasta que terminen los dos', async () => {
    const { arrancados, trabajando, mirar, ajustar } = armar()
    await mirar()
    await mirar()
    expect(arrancados).toEqual(['Beta', 'Gamma'])
    ajustar({ aLaVez: 1 })
    trabajando.delete('C:\\P\\Beta')
    await mirar()
    // Queda Gamma en marcha: con 1 a la vez ya está lleno.
    expect(arrancados).toEqual(['Beta', 'Gamma'])
    trabajando.delete('C:\\P\\Gamma')
    await mirar()
    expect(arrancados).toEqual(['Beta', 'Gamma', 'Delta'])
  })

  it('apagar el avance con pasos en marcha: los deja terminar, anota lo gastado y no toma más', async () => {
    const { archivo, arrancados, trabajando, mirar, ajustar } = armar()
    await mirar()
    ajustar({ prendido: false })
    trabajando.clear()
    await mirar()
    await mirar()
    expect(arrancados).toEqual(['Beta'])
    const [beta] = (await archivo.leer()).momentos
    expect(typeof beta?.termino).toBe('number')
  })

  it('con arranques.json roto: lo guarda como .roto, empieza uno nuevo y sigue tomando', async () => {
    await writeFile(join(dir, 'arranques.json'), '{ esto no es JSON')
    const { arrancados, mirar } = armar()
    await mirar()
    expect(arrancados).toEqual(['Beta'])
    expect((await readFile(join(dir, 'arranques.json.roto'), 'utf8')).startsWith('{ esto')).toBe(true)
    // El nuevo, leído de nuevo del disco, tiene el renglón de Beta.
    const otro = new ArchivoArranques(join(dir, 'arranques.json'))
    expect((await otro.leer()).momentos.map((m) => m.proyecto?.nombre)).toEqual(['Beta'])
  })

  it('si la conversación no se pudo abrir: lo dice el registro, libera el lugar y no insiste con ese paso', async () => {
    const intentos: string[] = []
    const { registro, mirar } = armar({
      arrancar: async (ruta) => {
        intentos.push(ruta.replace('C:\\P\\', ''))
        throw new Error('sin sesión')
      },
    })
    await mirar()
    await mirar()
    await mirar()
    expect(intentos).toEqual(['Beta', 'Gamma', 'Delta'])
    expect(registro.filter((r) => r.includes('no se pudo abrir la conversación'))).toHaveLength(3)
  })

  it('si leer el uso falla: lo anota, no toma nada y a la mirada siguiente vuelve a intentar', async () => {
    let falla = true
    const { arrancados, registro, mirar } = armar({
      usoActual: () => null,
      leerUso: async () => {
        if (falla) throw new Error('Claude Code no respondió')
        return uso(10)
      },
    })
    await mirar()
    expect(arrancados).toEqual([])
    expect(registro.some((r) => r.includes('falló al mirar: Claude Code no respondió'))).toBe(true)
    falla = false
    await mirar()
    expect(arrancados).toEqual(['Beta'])
  })

  it('abrir en pantalla el proyecto que avanza no lo corta; al terminar, queda apartado mientras lo usás', async () => {
    const { archivo, arrancados, trabajando, usados, mirar, archivar } = armar()
    archivar('Gamma')
    archivar('Delta')
    await mirar()
    usados.add('C:\\P\\Beta')
    await mirar()
    expect(trabajando.has('C:\\P\\Beta')).toBe(true)
    trabajando.clear()
    await mirar()
    expect(typeof (await archivo.leer()).momentos[0]?.termino).toBe('number')
    expect(arrancados).toEqual(['Beta'])
  })

  it('archivar el proyecto que avanza: el paso termina y se anota, y no se toma de nuevo', async () => {
    const { archivo, arrancados, trabajando, mirar, archivar } = armar()
    await mirar()
    archivar('Beta')
    trabajando.clear()
    await mirar()
    expect(arrancados).toEqual(['Beta', 'Gamma'])
    const { momentos } = await archivo.leer()
    expect(typeof momentos.find((m) => m.proyecto?.nombre === 'Beta')?.termino).toBe('number')
  })

  it('cerrar Iridium con pasos en marcha deja de mirar: no toma nada más', async () => {
    const { a, arrancados, trabajando, mirar } = armar()
    await mirar()
    a.cerrar()
    trabajando.clear()
    await mirar()
    expect(arrancados).toEqual(['Beta'])
  })
})
