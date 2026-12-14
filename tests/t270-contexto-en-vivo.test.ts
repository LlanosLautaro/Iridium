// T-270 (R-205): la cuenta de tokens del turno a la vista mientras la IA trabaja, no recién al final.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { CambioConversacion } from '../src/compartido/puente'
import { Conversaciones } from '../src/main/app/conversacion'
import { leerPreguntasAbiertas } from '../src/main/app/proyectos'
import { ArchivoSesiones } from '../src/main/infra/sesiones'
import { crearMotorFalso } from '../src/main/motor/motor'
import { contextoEnVivo, usadosDeRespuesta } from '../src/main/motor/sdk'

describe('lo usado en una respuesta del modelo (T-270)', () => {
  it('es lo que entró al modelo, con lo que estaba en caché; sin el uso, 0', () => {
    expect(
      usadosDeRespuesta({
        input_tokens: 12,
        cache_creation_input_tokens: 3_000,
        cache_read_input_tokens: 40_000,
        output_tokens: 900,
      }),
    ).toBe(43_012)
    expect(usadosDeRespuesta(null)).toBe(0)
    expect(usadosDeRespuesta({ input_tokens: 'x' })).toBe(0)
  })

  it('el contexto en vivo va sin desglose, con la caché de la sesión', () => {
    expect(contextoEnVivo(50_000, 200_000, { cacheMs: 300_000, ultimoPedido: 7 })).toEqual({
      usados: 50_000,
      maximo: 200_000,
      porcentaje: 25,
      categorias: null,
      cacheMs: 300_000,
      ultimoPedido: 7,
    })
  })
})

describe('la conversación muestra el contexto mientras la IA trabaja (T-270)', () => {
  let raiz: string
  let alfa: string
  let cambios: CambioConversacion[]
  beforeEach(async () => {
    raiz = await mkdtemp(join(tmpdir(), 'iridium-t270-'))
    alfa = join(raiz, 'Alfa')
    await mkdir(join(alfa, 'docs'), { recursive: true })
    await writeFile(join(alfa, 'docs', 'estado.md'), '# Estado\n\n## Preguntas abiertas\n(ninguna)\n')
    cambios = []
  })
  afterEach(async () => {
    await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 })
  })

  async function hasta(condicion: () => boolean, ms = 2_000): Promise<void> {
    const fin = Date.now() + ms
    while (!condicion()) {
      if (Date.now() > fin) throw new Error('No pasó a tiempo')
      await new Promise((r) => setTimeout(r, 5))
    }
  }

  it('sube con la primera respuesta, sin esperar el final, y el del final lo reemplaza con su desglose', async () => {
    const registro = new ArchivoSesiones(join(raiz, 'datos', 'sesiones.json'))
    const guardar = vi.spyOn(registro, 'guardar')
    const c = new Conversaciones({
      motor: crearMotorFalso({ pasoMs: 10 }),
      registro,
      preguntas: leerPreguntasAbiertas,
      alCambio: (x) => cambios.push(x),
      ajuste: async () => ({ modelo: null, esfuerzo: null }),
      motorListo: async () => ({ tipo: 'listo', suscripcion: 'max', modelos: [] }),
    })
    await c.seguir(alfa, {})
    const ultimo = () => cambios.at(-1)
    // Mientras trabaja: 20 mil del inicio más la mitad de lo que suma el turno, sin desglose.
    await hasta(() => ultimo()?.contexto != null)
    expect(ultimo()?.ficha?.estado).toBe('trabajando')
    expect(ultimo()?.contexto).toMatchObject({ usados: 35_000, porcentaje: 18, categorias: null })
    // El en vivo no se escribe en el registro.
    const conContexto = () => guardar.mock.calls.filter((llamada) => llamada[2]?.contexto)
    expect(conContexto()).toEqual([])
    await hasta(() => ultimo()?.ficha?.estado === 'terminada' && (ultimo()?.contexto?.usados ?? 0) === 50_000)
    expect(ultimo()?.contexto?.categorias?.length).toBeGreaterThan(0)
    await hasta(() => conContexto().length === 1)
    expect(conContexto()[0]?.[2]?.contexto?.usados).toBe(50_000)
    await c.detenerTodo()
  })
})
