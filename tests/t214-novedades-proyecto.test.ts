// Novedades de un proyecto (frente Novedades, T-214, Q-428): lo mismo que el cartel «Mientras no estabas», de ese
// proyecto y persistente. Las reglas (qué renglones son del proyecto y cuáles están sin ver) y lo visto en el disco.
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { claveDeRuta, novedadesDeProyecto, porDia } from '../src/compartido/novedades-proyecto'
import type { ArmadoSinUsarVista, RenglonArranqueVista } from '../src/compartido/puente'
import { archivoNovedadesProyectos } from '../src/main/infra/novedades-proyectos'

const ALFA = 'C:\\Proyectos\\Alfa'
const BETA = 'C:\\Proyectos\\Beta'
const HORA = 3_600_000
const T0 = new Date(2026, 11, 7, 12, 0).getTime()

const avance = (
  cuando: number,
  ruta: string,
  extra: Partial<RenglonArranqueVista> = {},
): RenglonArranqueVista => ({
  cuando,
  resultado: 'arranco',
  proyecto: { ruta, nombre: 'X', estado: 'terminada', preguntas: 0, frenan: 0 },
  avance: { frente: 'Demo', texto: 'Un paso' },
  ...extra,
})
const armado = (cuando: number, ruta: string): ArmadoSinUsarVista => ({
  cuando,
  ruta,
  nombre: 'X',
  resultado: 'ok',
  motivo: null,
})

describe('las novedades de un proyecto (T-214)', () => {
  it('solo lo de ese proyecto, lo que abrió una conversación, del más nuevo al más viejo', () => {
    const semana = [
      avance(T0 - HORA, ALFA),
      avance(T0 - 2 * HORA, 'c:/proyectos/alfa/'), // la misma ruta escrita de otra forma
      avance(T0 - 3 * HORA, BETA),
      { cuando: T0 - 4 * HORA, resultado: 'semana' as const, proyecto: null },
    ]
    const armados = [armado(T0 - 30 * 60_000, ALFA), armado(T0 - 5 * HORA, BETA)]
    const n = novedadesDeProyecto(ALFA, { semana, aviso: [], armados: [], armadosSemana: armados }, null)
    expect(n.renglones.map((r) => [r.tipo, r.cuando])).toEqual([
      ['armado', T0 - 30 * 60_000],
      ['avance', T0 - HORA],
      ['avance', T0 - 2 * HORA],
    ])
    // Nada sin ver: el cartel ya no lo muestra (tocaste Listo).
    expect(n.sinVer).toBe(0)
  })

  it('sin ver: lo que el cartel todavía muestra y no se miró en la sección', () => {
    const viejo = avance(T0 - 3 * HORA, ALFA)
    const nuevo = avance(T0 - HORA, ALFA)
    const a = armado(T0 - 2 * HORA, ALFA)
    const arranque = { semana: [nuevo, viejo], aviso: [viejo, nuevo], armados: [a], armadosSemana: [a] }
    expect(novedadesDeProyecto(ALFA, arranque, null).sinVer).toBe(3)
    // Se miró la sección hasta el armado: queda sin ver solo lo de después.
    const n = novedadesDeProyecto(ALFA, arranque, T0 - 2 * HORA)
    expect(n.sinVer).toBe(1)
    expect(n.renglones.find((r) => r.sinVer)?.cuando).toBe(T0 - HORA)
    // Otro proyecto no cuenta lo de Alfa.
    expect(novedadesDeProyecto(BETA, arranque, null).sinVer).toBe(0)
  })

  it('sin arranque leído, nada; un día por bloque', () => {
    expect(novedadesDeProyecto(ALFA, null, null)).toEqual({ renglones: [], sinVer: 0 })
    const ayer = T0 - 24 * HORA
    const dias = porDia([{ cuando: T0 }, { cuando: T0 - HORA }, { cuando: ayer }])
    expect(dias.map((d) => d.renglones.length)).toEqual([2, 1])
  })

  it('la clave de una ruta no depende de cómo se escribió', () => {
    expect(claveDeRuta('C:/Proyectos//Alfa/')).toBe(claveDeRuta('c:\\proyectos\\alfa'))
  })
})

describe('lo visto en el disco (novedades-proyectos.json)', () => {
  let carpeta: string
  beforeEach(async () => {
    carpeta = await mkdtemp(join(tmpdir(), 'iridium-t214-'))
  })
  afterEach(async () => {
    await rm(carpeta, { recursive: true, force: true })
  })

  it('guarda hasta cuándo se vio cada proyecto, sin volver atrás, y limpia lo que ya no está', async () => {
    const alfa = join(carpeta, 'Alfa')
    await mkdir(alfa)
    const archivo = join(carpeta, 'novedades-proyectos.json')
    // El archivo de NV-I2 (los commits) se lee vacío, sin marcarlo roto.
    await writeFile(archivo, JSON.stringify({ version: 1, proyectos: {} }))
    const a = archivoNovedadesProyectos(archivo)
    expect(await a.leer()).toEqual({})
    expect(existsSync(`${archivo}.roto`)).toBe(false)
    await a.vistas(alfa, 200)
    await a.vistas(alfa, 100)
    await a.vistas(join(carpeta, 'Gamma'), 50)
    expect(await a.leer()).toEqual({ [claveDeRuta(alfa)]: 200 })
    const guardado = JSON.parse(await readFile(archivo, 'utf8'))
    expect(guardado.version).toBe(2)
  })

  // La calidad del frente (paso 8): lo que puede perder lo visto.
  it('uno roto se lee vacío y queda su copia; lo que se anota después se guarda', async () => {
    const alfa = join(carpeta, 'Alfa')
    await mkdir(alfa)
    const archivo = join(carpeta, 'novedades-proyectos.json')
    for (const roto of ['{ roto', JSON.stringify({ version: 2, vistos: { x: 'ayer' } }), '']) {
      await rm(`${archivo}.roto`, { force: true })
      await writeFile(archivo, roto)
      const a = archivoNovedadesProyectos(archivo)
      expect(await a.leer()).toEqual({})
      expect(existsSync(`${archivo}.roto`)).toBe(true)
      await a.vistas(alfa, 300)
      expect(await a.leer()).toEqual({ [claveDeRuta(alfa)]: 300 })
    }
  })

  it('dos proyectos que anotan a la vez no se pisan', async () => {
    const rutas = await Promise.all(
      ['Alfa', 'Beta', 'Gamma', 'Delta'].map(async (n) => {
        await mkdir(join(carpeta, n))
        return join(carpeta, n)
      }),
    )
    const archivo = join(carpeta, 'novedades-proyectos.json')
    const a = archivoNovedadesProyectos(archivo)
    await Promise.all(rutas.flatMap((r, i) => [a.vistas(r, i + 1), a.vistas(r, 100 + i)]))
    expect(await a.leer()).toEqual(Object.fromEntries(rutas.map((r, i) => [claveDeRuta(r), 100 + i])))
    // Sin temporales sueltos.
    expect(existsSync(`${archivo}.tmp`)).toBe(false)
  })
})

describe('una semana cargada (la calidad del frente)', () => {
  it('2000 renglones de 40 proyectos: los de uno, en orden, sin trabar', () => {
    const rutas = Array.from({ length: 40 }, (_, i) => `C:\\Proyectos\\P${i}`)
    const semana = Array.from({ length: 2000 }, (_, i) => avance(T0 - i * 60_000, rutas[i % 40] ?? ALFA))
    const armados = Array.from({ length: 400 }, (_, i) => armado(T0 - i * 60_000 - 1, rutas[i % 40] ?? ALFA))
    const arranque = { semana, aviso: semana, armados, armadosSemana: armados }
    const antes = performance.now()
    const n = novedadesDeProyecto(rutas[7] ?? ALFA, arranque, null)
    const tardo = performance.now() - antes
    expect(n.renglones).toHaveLength(60)
    expect(n.sinVer).toBe(60)
    expect(n.renglones.map((r) => r.cuando)).toEqual(
      [...n.renglones.map((r) => r.cuando)].sort((x, y) => y - x),
    )
    expect(new Set(n.renglones.map((r) => r.clave)).size).toBe(60)
    // La barra lo cuenta en cada dibujo: medido en 2–4 ms; el tope es holgado porque otras pruebas corren a la vez.
    expect(tardo).toBeLessThan(500)
  })

  it('un renglón sin proyecto, de otro resultado o con la ruta vacía no entra ni rompe', () => {
    const raros = [
      { cuando: T0, resultado: 'arranco' as const, proyecto: null },
      { ...avance(T0 - 1, ALFA), resultado: 'fallo' as const },
      avance(T0 - 2, ''),
      avance(T0 - 3, ALFA),
    ]
    const n = novedadesDeProyecto(ALFA, { semana: raros, aviso: raros, armados: [], armadosSemana: [] }, null)
    expect(n.renglones.map((r) => r.cuando)).toEqual([T0 - 3])
    expect(
      novedadesDeProyecto('', { semana: raros, aviso: raros, armados: [] }, null).renglones,
    ).toHaveLength(1)
  })
})
