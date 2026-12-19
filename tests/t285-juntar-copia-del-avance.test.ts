// T-285 (Frentes, En paralelo): una copia que abrió el avance solo y no se pudo juntar con el proyecto (las dos cambiaron
// lo mismo) dejaba fuera del avance, para siempre y sin decirlo, a su frente y a los que chocan con él. Ahora el avance la
// retoma: un paso chico, en esa misma copia, con el pedido de traer lo del proyecto y resolver lo que choca. Lo demás del
// proyecto sigue esperando a que se junte.
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { pedidoJuntarChoca } from '../src/compartido/juntar'
import type { UsoSuscripcion } from '../src/compartido/puente'
import { AvanceSolo, type CopiasDelAvance } from '../src/main/app/avance'
import { AJUSTE_AVANCE_INICIAL, type FrenteDelAvance, type PasoSolo } from '../src/main/core/avance'
import { frentesFueraDelAvance } from '../src/main/core/paralelo'
import { ArchivoArranques } from '../src/main/infra/arranques'

const A_LAS_3 = new Date(2026, 11, 19, 3, 0).getTime()
const ALFA = 'C:PAlfa'
const COPIA = 'C:Datoscopiasalfamovil'

/** Alfa: Movil y Migracion chocan (los dos tocan el núcleo). */
const FRENTES: FrenteDelAvance[] = [
  { clave: 'movil', toca: ['src/movil', 'src/nucleo/movil.ts'], choques: [{ clave: 'migracion' }] },
  { clave: 'migracion', toca: ['src/nucleo', 'src/movil'], choques: [{ clave: 'movil' }] },
]

const uso: UsoSuscripcion = {
  cincoHoras: { usado: 5, libera: A_LAS_3 + 3_600_000, agotada: false },
  semana: { usado: 20, libera: null, agotada: false },
  ritmo: null,
  leido: A_LAS_3,
}

const PASO_MIGRACION: PasoSolo = {
  ruta: ALFA,
  proyecto: 'Alfa',
  frente: 'Migración',
  carpeta: 'migracion',
  texto: 'La ventana nueva',
  tamano: 'grande',
  linea: 12,
  enCurso: true,
  actualizado: A_LAS_3 - 86_400_000,
}

let dir: string
beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'iridium-t285-'))
})
afterEach(async () => {
  await rm(dir, { recursive: true, force: true })
})

function armar(o: {
  chocan: boolean
  apagados?: { proyectos: string[]; frentes: { ruta: string; carpeta: string }[] }
}) {
  const arrancados: { lugar: string; texto: string | null }[] = []
  const trabajando = new Set<string>()
  const copias: CopiasDelAvance = {
    frentes: async () => FRENTES,
    pueden: async () => new Set(['migracion']),
    abrir: async () => 'C:Datoscopiasalfaotra',
    cerrar: async () => {},
  }
  const a = new AvanceSolo({
    ajuste: async () => ({ ...AJUSTE_AVANCE_INICIAL, prendido: true, frentesEnParalelo: true }),
    apagados: async () => o.apagados ?? { proyectos: [], frentes: [] },
    usoActual: () => uso,
    leerUso: async () => uso,
    bandeja: async () => [],
    pasos: async () => [PASO_MIGRACION],
    enMarcha: () => [],
    paralelo: async () => ({
      trabajando: trabajando.has(COPIA) ? [ALFA] : [],
      frentes: [{ ruta: ALFA, carpetas: frentesFueraDelAvance(FRENTES, ['movil']) }],
      quietas: trabajando.has(COPIA) ? [] : [{ ruta: ALFA, frente: 'movil', carpeta: COPIA }],
      chocan:
        o.chocan && !trabajando.has(COPIA)
          ? [{ ruta: ALFA, frente: 'movil', carpeta: COPIA, base: 'main', archivos: ['src/movil/a.ts'] }]
          : [],
    }),
    copias,
    sesionLista: async () => true,
    arrancar: async (lugar, _m, texto) => {
      arrancados.push({ lugar, texto })
      trabajando.add(lugar)
    },
    archivo: new ArchivoArranques(join(dir, 'arranques.json')),
    segundosSinUsar: () => 3 * 3600,
    ahora: () => A_LAS_3,
  })
  return { a, arrancados }
}

describe('la copia del avance que chocó (T-285)', () => {
  it('sin el arreglo, el frente que choca con la copia no se toma (lo que pasaba)', async () => {
    const { a, arrancados } = armar({ chocan: false })
    await a.mirar()
    expect(arrancados).toEqual([])
  })

  it('el avance la retoma en esa misma copia, con el pedido de juntarla', async () => {
    const { a, arrancados } = armar({ chocan: true })
    await a.mirar()
    expect(arrancados).toHaveLength(1)
    expect(arrancados[0]?.lugar).toBe(COPIA)
    expect(arrancados[0]?.texto).toContain(`Avance solo: ${pedidoJuntarChoca(['src/movil/a.ts'], 'main')}`)
  })

  it('no la retoma otra vez mientras su IA trabaja, ni empieza el frente que choca', async () => {
    const { a, arrancados } = armar({ chocan: true })
    await a.mirar()
    await a.mirar()
    expect(arrancados).toHaveLength(1)
  })

  it('con el frente apagado, no la toca', async () => {
    const { a, arrancados } = armar({
      chocan: true,
      apagados: { proyectos: [], frentes: [{ ruta: ALFA, carpeta: 'movil' }] },
    })
    await a.mirar()
    expect(arrancados).toEqual([])
  })
})
