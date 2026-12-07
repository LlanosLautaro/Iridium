// T-226 (frente Android): el celular le cuenta sus errores a la PC. El servidor de verdad en un puerto libre: lo que
// manda la app (`POST /api/errores`) queda en el registro del día, solo del celular emparejado, con un tope de tamaño y
// de cantidad por hora, una vez aunque llegue dos veces. Y cómo queda la línea del registro.
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { PedidoError } from '../src/compartido/celular'
import { ERRORES_POR_HORA, lineaDeErrorCelular } from '../src/main/core/celular'
import { archivoCelular } from '../src/main/infra/celular'
import { redFalsa } from '../src/main/infra/red-local'
import { Celular } from '../src/main/puente/celular'

let datos: string
let celular: Celular
let puerto: number
let clave: string
let registro: string[]
let ahora: number

const error = (o: Partial<PedidoError> = {}): PedidoError => ({
  pedido: `error-${Math.random().toString(36).slice(2, 12)}`,
  cuando: new Date(ahora).toISOString(),
  donde: 'bajar la versión',
  version: '0.7.0',
  mensaje: 'No se pudo bajar la 0.7.1 (otro)',
  detalle: 'Faltan datos (getLong)',
  ...o,
})

const mandar = (cuerpo: unknown, conClave = true) =>
  fetch(`http://127.0.0.1:${puerto}/api/errores`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(conClave ? { Authorization: `Bearer ${clave}` } : {}),
    },
    body: typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo),
  })

const errores = () => registro.filter((l) => l.startsWith('Celular: falló la app'))

beforeEach(async () => {
  datos = await mkdtemp(join(tmpdir(), 'iridium-errores-'))
  registro = []
  ahora = Date.parse('2026-12-07T15:00:00')
  celular = new Celular({
    archivo: archivoCelular(join(datos, 'celular.json')),
    red: redFalsa('falso'),
    puerto: 0,
    version: '9.9.9',
    proyectos: async () => ({
      tipo: 'lista',
      raiz: datos,
      proyectos: [],
      iridium: { carpeta: '', ideas: null, skills: null, mudanza: null },
    }),
    preguntas: async () => ({ tipo: 'ok', preguntas: [], respuestas: [] }) as never,
    responder: async () => ({ tipo: 'error', mensaje: '' }) as never,
    ideas: async () => ({ tipo: 'ok', ideas: [] }),
    anotar: async () => ({ tipo: 'error', mensaje: '' }),
    alCambio: () => {},
    registrar: (t) => registro.push(t),
    reloj: () => ahora,
  })
  const e = await celular.emparejar()
  if (e.tipo !== 'emparejando') throw new Error(`no quedó emparejando: ${e.tipo}`)
  puerto = (celular as unknown as { servidor: { puerto: number } }).servidor.puerto
  const r = await fetch(`http://127.0.0.1:${puerto}/api/emparejar`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ codigo: e.codigo, nombre: 'Pixel de prueba' }),
  })
  clave = ((await r.json()) as { clave: string }).clave
})

afterEach(async () => {
  await celular.cerrar()
  await rm(datos, { recursive: true, force: true })
})

describe('POST /api/errores', () => {
  it('lo que falló en la app queda en el registro, con el motivo y el detalle', async () => {
    const r = await mandar(error())
    expect(r.status).toBe(200)
    expect(await r.json()).toEqual({ tipo: 'anotado' })
    expect(errores()).toEqual([
      'Celular: falló la app 0.7.0 de Pixel de prueba (bajar la versión): No se pudo bajar la 0.7.1 (otro)\n' +
        '    Faltan datos (getLong)',
    ])
  })

  it('solo del celular emparejado', async () => {
    expect((await mandar(error(), false)).status).toBe(401)
    expect(errores()).toEqual([])
  })

  it('con un tope de tamaño y de forma', async () => {
    expect((await mandar(error({ detalle: 'x'.repeat(4001) }))).status).toBe(400)
    expect((await mandar({ ...error(), clave: 'otra cosa' })).status).toBe(400)
    expect((await mandar(`{"detalle":"${'x'.repeat(20_000)}"}`)).status).toBe(413)
    expect(errores()).toEqual([])
  })

  it('si la app lo manda dos veces (no supo que llegó), se anota una', async () => {
    const e = error()
    expect((await mandar(e)).status).toBe(200)
    expect((await mandar(e)).status).toBe(200)
    expect(errores()).toHaveLength(1)
  })

  it(`más de ${ERRORES_POR_HORA} en una hora no se anotan, y se avisa una vez`, async () => {
    for (let i = 0; i < ERRORES_POR_HORA; i++) expect((await mandar(error())).status).toBe(200)
    expect(await (await mandar(error())).json()).toEqual({ tipo: 'de-mas' })
    expect(await (await mandar(error())).json()).toEqual({ tipo: 'de-mas' })
    expect(errores()).toHaveLength(ERRORES_POR_HORA)
    expect(registro.filter((l) => l.includes('los que siguen no se anotan'))).toHaveLength(1)
    // Pasada la hora, vuelve a anotar.
    ahora += 60 * 60_000
    expect(await (await mandar(error())).json()).toEqual({ tipo: 'anotado' })
    expect(errores()).toHaveLength(ERRORES_POR_HORA + 1)
  })
})

describe('la línea del registro', () => {
  const base = {
    cuando: '2026-12-07T15:00:00',
    donde: 'pantalla',
    version: '0.7.0',
    mensaje: 'TypeError: x is undefined',
  }
  const t = Date.parse('2026-12-07T15:01:00')

  it('si pasó hace un rato (la PC no estaba), dice cuándo', () => {
    expect(lineaDeErrorCelular({ ...base, cuando: '2026-12-07T09:05:00' }, 'Pixel', t)).toBe(
      'Celular: falló la app 0.7.0 de Pixel (pantalla; pasó el 07/12 a las 09:05): TypeError: x is undefined',
    )
    expect(lineaDeErrorCelular(base, 'Pixel', t)).not.toContain('pasó')
  })

  it('sin caracteres de control ni saltos en la primera línea; el detalle, con sangría y recortado', () => {
    const detalle = Array.from({ length: 50 }, (_, i) => `  at f${i} (app.js:${i})`).join('\r\n')
    const l = lineaDeErrorCelular(
      { ...base, mensaje: 'uno\ndos\u0007\u001b[31m', detalle },
      'Pixel',
      t,
    ).split('\n')
    expect(l[0]).toBe('Celular: falló la app 0.7.0 de Pixel (pantalla): uno dos  [31m')
    expect(l[1]).toBe('    at f0 (app.js:0)')
    expect(l).toHaveLength(1 + 40 + 1)
    expect(l.at(-1)).toBe('    (10 líneas más)')
  })
})
