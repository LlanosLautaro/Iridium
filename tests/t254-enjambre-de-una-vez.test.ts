// T-254 (R-198): el enjambre tardaba en tomar uno tras otro. Por cada paso releía la lista de proyectos, leía el uso
// (abre Claude Code) y esperaba a que la conversación arrancara (ponerse al día con el remoto y abrir la IA). Ahora, en
// una vuelta, lee el uso una vez y no espera el arranque: toma todo lo que entra y anota cuánto tardó.
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { AjusteAvance, UsoSuscripcion } from '../src/compartido/puente'
import { candidatosDe } from '../src/main/app/arranque'
import { AvanceSolo } from '../src/main/app/avance'
import { AJUSTE_AVANCE_INICIAL, type PasoSolo } from '../src/main/core/avance'
import { ArchivoArranques } from '../src/main/infra/arranques'

const A_LAS_3 = new Date(2026, 11, 11, 15, 0).getTime()

describe('el enjambre toma de una vez (T-254)', () => {
  let dir: string
  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'iridium-t254-'))
  })
  afterEach(async () => {
    await rm(dir, { recursive: true, force: true })
  })
  const uso: UsoSuscripcion = {
    cincoHoras: { usado: 5, libera: A_LAS_3 + 3_600_000, agotada: false },
    semana: { usado: 20, libera: null, agotada: false },
    ritmo: null,
    leido: A_LAS_3,
  }
  const paso = (proyecto: string): PasoSolo => ({
    ruta: `C:\\P\\${proyecto}`,
    proyecto,
    frente: 'Galería',
    carpeta: 'galeria',
    texto: `Seguir ${proyecto}`,
    tamano: 'chico',
    linea: 9,
    enCurso: false,
    actualizado: A_LAS_3 - 86_400_000,
  })

  function armar(enjambre: number) {
    const trabajando = new Set<string>()
    const arrancados: string[] = []
    const registro: string[] = []
    let lecturasUso = 0
    /** Cada arranque queda colgado hasta que se lo suelte: así se ve si el enjambre lo espera. */
    const sueltos: (() => void)[] = []
    const ajuste: AjusteAvance = { ...AJUSTE_AVANCE_INICIAL, prendido: false, aLaVez: 1, enjambre }
    const a = new AvanceSolo({
      ajuste: async () => ajuste,
      apagados: async () => ({ proyectos: [], frentes: [] }),
      usoActual: () => uso,
      leerUso: async () => {
        lecturasUso++
        return uso
      },
      bandeja: async () => [],
      pasos: async () => ['Alfa', 'Beta', 'Gamma', 'Delta'].map(paso).filter((p) => !trabajando.has(p.ruta)),
      revisiones: async () => [],
      enMarcha: () => [...trabajando],
      sesionLista: async () => true,
      arrancar: (lugar) => {
        arrancados.push(lugar)
        trabajando.add(lugar)
        return new Promise<void>((listo) => sueltos.push(listo))
      },
      archivo: new ArchivoArranques(join(dir, 'arranques.json')),
      segundosSinUsar: () => 0,
      ahora: () => A_LAS_3,
      registrar: (t) => void registro.push(t),
    })
    return { a, arrancados, registro, sueltos, lecturas: () => lecturasUso }
  }

  it('no espera a que arranque cada conversación: toma los tres en la misma mirada', async () => {
    const m = armar(3)
    await m.a.enjambre(true)
    // Sin el cambio, esta mirada quedaba esperando el primer arranque, que no termina.
    await m.a.mirar()
    expect(m.arrancados).toEqual(['C:\\P\\Alfa', 'C:\\P\\Beta', 'C:\\P\\Gamma'])
    expect(m.a.estadoEnjambre()).toMatchObject({ trabajando: 3, tomados: 3 })
    for (const s of m.sueltos) s()
  })

  it('lee el uso una vez por vuelta, no una por paso', async () => {
    const m = armar(3)
    await m.a.enjambre(true)
    await m.a.mirar()
    expect(m.lecturas()).toBe(1)
    for (const s of m.sueltos) s()
  })

  it('anota en el registro cuánto tardó en tomar y cuánto de eso fue leer los proyectos', async () => {
    const m = armar(2)
    await m.a.enjambre(true)
    await m.a.mirar()
    expect(
      m.registro.some((l) =>
        /^Avance solo: el enjambre tomó 2 en \d+\.\d s \(leer los proyectos: \d+\.\d s\)$/.test(l),
      ),
    ).toBe(true)
    for (const s of m.sueltos) s()
  })
})

describe('las respuestas sin procesar se buscan en todos los proyectos a la vez (T-254)', () => {
  it('mira todos a la vez y deja el orden de la lista', async () => {
    const tarjeta = (n: string) =>
      ({
        ruta: `C:\\P\\${n}`,
        nombre: n,
        archivado: false,
        framework: { fecha: '2026-12-01', novedades: [] },
        preguntas: { respondidas: 1 },
      }) as unknown as Parameters<typeof candidatosDe>[0][number]
    let enVuelo = 0
    let maximo = 0
    const r = await candidatosDe(['Alfa', 'Beta', 'Gamma'].map(tarjeta), {
      enMarcha: () => [],
      usadaAfuera: async () => {
        enVuelo++
        maximo = Math.max(maximo, enVuelo)
        await new Promise((listo) => setTimeout(listo, 20))
        enVuelo--
        return false
      },
      pendientes: async () => [{ codigo: 'Q-1', estado: 'respondida' }] as never,
      fechaRespuesta: async () => 1,
    })
    expect(r.map((c) => c.nombre)).toEqual(['Alfa', 'Beta', 'Gamma'])
    expect(maximo).toBe(3)
  })
})
