// PA-I2: lo que se ve del avance solo con varios a la vez (frente En paralelo, D-229 › 6 y 7). La ficha de la sesión
// lleva el paso mientras trabaja (la tarjeta de Inicio dice «▶ Avanzando sola · …»); al terminar, `arranques.json` anota
// cuándo y si el usuario estaba; el aviso al volver deja afuera lo que pasó todo con el usuario delante (PA-4).
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { avanceDe } from '../src/compartido/avanzando'
import type { AjusteAvance, CambioConversacion, UsoSuscripcion } from '../src/compartido/puente'
import { AvanceSolo } from '../src/main/app/avance'
import { Conversaciones } from '../src/main/app/conversacion'
import { leerPreguntasAbiertas } from '../src/main/app/proyectos'
import { paraElAviso, SIN_USAR_PARA_EL_AVISO_S } from '../src/main/core/arranque'
import { AJUSTE_AVANCE_INICIAL, ausente, type PasoSolo, TEXTO_REVISION } from '../src/main/core/avance'
import { ArchivoArranques } from '../src/main/infra/arranques'
import { ArchivoSesiones } from '../src/main/infra/sesiones'
import { crearMotorFalso } from '../src/main/motor/motor'

const MIN = 60_000
const HORA = 60 * MIN
const A_LAS_3 = new Date(2026, 11, 2, 15, 0).getTime()
const paralelo: AjusteAvance = { ...AJUSTE_AVANCE_INICIAL, prendido: true }
const uso: UsoSuscripcion = {
  cincoHoras: { usado: 10, libera: A_LAS_3 + 2 * HORA, agotada: false },
  semana: { usado: 30, libera: null, agotada: false },
  ritmo: null,
  leido: A_LAS_3,
}
const paso = (proyecto: string): PasoSolo => ({
  ruta: `C:\\P\\${proyecto}`,
  proyecto,
  frente: 'Galería',
  carpeta: 'galeria',
  texto: `Ver las fotos de ${proyecto}`,
  tamano: 'chico',
  linea: 7,
  enCurso: true,
  actualizado: A_LAS_3 - 24 * HORA,
})

let dir: string
beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'iridium-pa2-'))
})
afterEach(async () => {
  await rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 })
})

async function hasta(condicion: () => boolean, ms = 2_000): Promise<void> {
  const fin = Date.now() + ms
  while (!condicion()) {
    if (Date.now() > fin) throw new Error('No pasó a tiempo')
    await new Promise((r) => setTimeout(r, 5))
  }
}

describe('la ficha de un paso del avance (PA-3, D-229 › 6)', () => {
  async function armar() {
    const alfa = join(dir, 'Alfa')
    await mkdir(join(alfa, 'docs'), { recursive: true })
    await writeFile(join(alfa, 'docs', 'estado.md'), '# Estado\n\n## Preguntas abiertas\n(ninguna)\n')
    const cambios: CambioConversacion[] = []
    const c = new Conversaciones({
      motor: crearMotorFalso({ pasoMs: 20 }),
      registro: new ArchivoSesiones(join(dir, 'datos', 'sesiones.json')),
      preguntas: leerPreguntasAbiertas,
      alCambio: (x) => cambios.push(x),
    })
    const ficha = () => cambios.filter((x) => x.ruta === alfa).at(-1)?.ficha ?? null
    return { c, alfa, ficha }
  }

  it('mientras trabaja lleva el texto del paso; al terminar, ya no', async () => {
    const { c, alfa, ficha } = await armar()
    await c.seguir(
      alfa,
      { nueva: true, texto: 'Avance solo: seguí…' },
      { arranque: A_LAS_3, motivo: 'avance', paso: 'Ver las fotos' },
    )
    expect(ficha()).toMatchObject({ estado: 'trabajando', avance: 'Ver las fotos' })
    expect(avanceDe(ficha())).toBe('Ver las fotos')
    await hasta(() => ficha()?.estado === 'terminada')
    expect(avanceDe(ficha())).toBeNull()
  })

  it('una sesión que abrió el usuario no lo lleva: la tarjeta sigue diciendo «Trabajando»', async () => {
    const { c, alfa, ficha } = await armar()
    await c.seguir(alfa, { texto: 'Hacé algo' })
    expect(ficha()?.estado).toBe('trabajando')
    expect(avanceDe(ficha())).toBeNull()
  })

  it('si el usuario le escribe mientras trabaja, pasa a ser suya', async () => {
    const { c, alfa, ficha } = await armar()
    await c.seguir(
      alfa,
      { nueva: true, texto: 'Avance solo: seguí…' },
      { arranque: A_LAS_3, motivo: 'avance', paso: 'Ver las fotos' },
    )
    await c.seguir(alfa, { texto: 'Y además esto' })
    expect(ficha()?.estado).toBe('trabajando')
    expect(avanceDe(ficha())).toBeNull()
  })
})

describe('lo que anota el motor (D-229 › 6 y 7)', () => {
  function armar(sinUsar: { s: number }) {
    let ahora = A_LAS_3
    const trabajando = new Set<string>()
    const arrancados: { ruta: string; paso: string }[] = []
    const archivo = new ArchivoArranques(join(dir, 'arranques.json'))
    const a = new AvanceSolo({
      ajuste: async () => paralelo,
      apagados: async () => ({ proyectos: [], frentes: [] }),
      usoActual: () => uso,
      leerUso: async () => uso,
      bandeja: async () => [
        { ruta: 'C:\\P\\Beta', nombre: 'Beta', preguntas: ['Q-3'], desde: A_LAS_3 - HORA },
      ],
      pasos: async () => [paso('Alfa')],
      revisiones: async () => [],
      enMarcha: () => [...trabajando],
      sesionLista: async () => true,
      arrancar: async (ruta, _marca, _texto, p) => {
        arrancados.push({ ruta: ruta.replace('C:\\P\\', ''), paso: p })
        trabajando.add(ruta)
      },
      archivo,
      segundosSinUsar: () => sinUsar.s,
      ahora: () => ahora,
    })
    return { a, archivo, arrancados, trabajando, pasar: (ms: number) => (ahora += ms) }
  }

  it('le pasa a la conversación el texto del paso; las respuestas, «tus respuestas»', async () => {
    const { a, arrancados, pasar } = armar({ s: 0 })
    await a.mirar()
    pasar(MIN)
    await a.mirar()
    expect(arrancados).toEqual([
      { ruta: 'Beta', paso: 'tus respuestas' },
      { ruta: 'Alfa', paso: 'Ver las fotos de Alfa' },
    ])
    expect(TEXTO_REVISION).toBe('Revisar las ideas y los frentes')
  })

  it('al terminar anota cuándo y cuánto llevaba Iridium sin usar', async () => {
    const sinUsar = { s: 0 }
    const { a, archivo, trabajando, pasar } = armar(sinUsar)
    await a.mirar()
    pasar(20 * MIN)
    sinUsar.s = 15 * 60
    trabajando.clear()
    await a.mirar()
    const beta = (await archivo.leer()).momentos.find((m) => m.proyecto?.nombre === 'Beta')
    // Empezó con el usuario delante; terminó con Iridium 15 minutos sin usar.
    expect(beta).toMatchObject({
      cuando: A_LAS_3,
      sinUsarIridium: 0,
      ausente: false,
      termino: A_LAS_3 + 20 * MIN,
      ausenteAlTerminar: true,
    })
  })
})

describe('si el usuario no estaba (PA-4)', () => {
  it('5 minutos sin usar Iridium, o menos si el avance solo pide menos', () => {
    expect(ausente(4 * 60, paralelo)).toBe(false)
    expect(ausente(5 * 60, paralelo)).toBe(true)
    expect(ausente(2 * 60, { ...paralelo, minutosSinUsar: 2 })).toBe(true)
    expect(ausente(2, paralelo, 2)).toBe(true)
  })
})

describe('el aviso al volver (PA-4, D-229 › 7)', () => {
  const renglon = (cuando: number, ausente?: boolean, ausenteAlTerminar?: boolean) => ({
    cuando,
    momento: 'avance' as const,
    resultado: 'arranco' as const,
    sinUsarIridium: 0,
    ...(ausente !== undefined ? { ausente } : {}),
    ...(ausenteAlTerminar !== undefined ? { ausenteAlTerminar } : {}),
  })

  it('lo que empezó y terminó con el usuario delante no entra; lo que empezó o terminó sin él, sí', () => {
    const momentos = [
      renglon(A_LAS_3, false, false),
      renglon(A_LAS_3 + MIN, true, false),
      renglon(A_LAS_3 + 2 * MIN, false, true),
      // Todavía trabajando, empezado con el usuario delante: no entra (todavía).
      renglon(A_LAS_3 + 3 * MIN, false),
      // Uno de antes de PA-I2, sin la marca: entra como antes.
      renglon(A_LAS_3 + 4 * MIN),
    ]
    expect(paraElAviso(momentos, null).map((m) => m.cuando)).toEqual([
      A_LAS_3 + MIN,
      A_LAS_3 + 2 * MIN,
      A_LAS_3 + 4 * MIN,
    ])
  })

  it('el Arranque sigue como antes: solo con Iridium sin usar 5 minutos al empezar', () => {
    const hora = { cuando: A_LAS_3, momento: 'hora', resultado: 'arranco' as const, sinUsarIridium: 0 }
    expect(paraElAviso([hora], null)).toEqual([])
    expect(paraElAviso([{ ...hora, sinUsarIridium: SIN_USAR_PARA_EL_AVISO_S }], null)).toHaveLength(1)
  })
})
