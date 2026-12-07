// Encontrar la PC en la red (frente Android, T-209): la PC contesta por UDP a la app que la busca, solo mientras el
// servidor del celular está abierto, con su nombre solo al mostrar un código y, con un celular emparejado, la prueba
// de que es su PC (que la app calcula igual con su clave). Con UDP de verdad en 127.0.0.1.
import { createHash, createHmac } from 'node:crypto'
import { createSocket } from 'node:dgram'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { PcEncontrada } from '../src/compartido/celular'
import { pruebaDeHuella } from '../src/main/core/celular'
import { archivoCelular } from '../src/main/infra/celular'
import { redFalsa } from '../src/main/infra/red-local'
import { leerPregunta } from '../src/main/puente/busqueda'
import { Celular } from '../src/main/puente/celular'

const RETO = 'abcdefghijklmnopqrstuvwx'
const pregunta = (reto = RETO) => JSON.stringify({ iridium: 'buscar', v: 1, reto })

/** Manda `texto` al puerto y junta lo que llega en `espera` ms. */
async function preguntar(puerto: number, textos: string[], espera = 300): Promise<unknown[]> {
  const s = createSocket('udp4')
  const llegadas: unknown[] = []
  s.on('message', (m) => llegadas.push(JSON.parse(m.toString('utf8'))))
  await new Promise<void>((listo) => s.bind(0, '127.0.0.1', () => listo()))
  for (const t of textos) s.send(t, puerto, '127.0.0.1')
  await new Promise((listo) => setTimeout(listo, espera))
  s.close()
  return llegadas
}

/** Lo mismo que calcula la app (`movil/src/buscar.ts` › pruebaEsperada), con WebCrypto. */
async function pruebaComoLaApp(clave: string, reto: string): Promise<string> {
  const t = new TextEncoder()
  const hex = (b: ArrayBuffer) => Buffer.from(b).toString('hex')
  const huella = hex(await crypto.subtle.digest('SHA-256', t.encode(clave)))
  const llave = await crypto.subtle.importKey(
    'raw',
    t.encode(huella),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  return hex(await crypto.subtle.sign('HMAC', llave, t.encode(reto)))
}

describe('la pregunta que llega', () => {
  it('lee solo una pregunta de Iridium bien formada', () => {
    expect(leerPregunta(Buffer.from(pregunta()))).toBe(RETO)
    expect(leerPregunta(Buffer.from('hola'))).toBeNull()
    expect(leerPregunta(Buffer.from(JSON.stringify({ iridium: 'buscar', v: 2, reto: RETO })))).toBeNull()
    expect(leerPregunta(Buffer.from(pregunta('corto')))).toBeNull()
    expect(leerPregunta(Buffer.from(pregunta('con espacios y más letras')))).toBeNull()
    expect(
      leerPregunta(Buffer.from(JSON.stringify({ iridium: 'buscar', v: 1, reto: RETO, otra: 1 }))),
    ).toBeNull()
    expect(leerPregunta(Buffer.alloc(600, 32))).toBeNull()
  })

  it('la prueba de la PC es la que calcula la app con su clave', async () => {
    const clave = 'una-clave-de-prueba'
    const huella = createHash('sha256').update(clave).digest('hex')
    expect(pruebaDeHuella(huella, RETO)).toBe(createHmac('sha256', huella).update(RETO).digest('hex'))
    expect(pruebaDeHuella(huella, RETO)).toBe(await pruebaComoLaApp(clave, RETO))
    expect(pruebaDeHuella(huella, `${RETO}x`)).not.toBe(pruebaDeHuella(huella, RETO))
  })
})

describe('la PC contesta a quien la busca', () => {
  let dir: string
  let celular: Celular
  let ahora: number
  const registro: string[] = []

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'iridium-busqueda-'))
    ahora = 1_800_000_000_000
    registro.length = 0
    celular = new Celular({
      archivo: archivoCelular(join(dir, 'celular.json')),
      red: redFalsa('falso'),
      puerto: 0,
      version: '9.9.9',
      proyectos: async () => ({
        tipo: 'lista',
        raiz: 'C:\\Proyectos',
        proyectos: [],
        iridium: { carpeta: '', ideas: null, skills: null, mudanza: null },
      }),
      preguntas: async (ruta) => ({ tipo: 'ok', ruta, pendientes: [] }),
      responder: async () => ({ tipo: 'no-esta' }),
      ideas: async () => ({ tipo: 'ok', ideas: [] }),
      anotar: async () => ({ tipo: 'error', mensaje: 'sin ideas' }),
      alCambio: () => {},
      registrar: (t) => registro.push(t),
      reloj: () => ahora,
    })
  })

  afterEach(async () => {
    await celular.cerrar()
    await rm(dir, { recursive: true, force: true })
  })

  const puertoDe = async () => {
    const e = await celular.estado()
    const d = 'direccion' in e ? e.direccion : null
    if (!d) throw new Error(`sin dirección: ${e.tipo}`)
    return Number(d.split(':')[1])
  }

  it('sin servidor no contesta nada', async () => {
    expect(await celular.contestarBusqueda(RETO)).toBeNull()
  })

  it('mostrando un código: dice su puerto y su nombre, sin prueba', async () => {
    await celular.emparejar()
    const puerto = await puertoDe()
    const [r, ...otras] = await preguntar(puerto, [pregunta()])
    expect(otras).toHaveLength(0)
    expect(PcEncontrada.parse(r)).toEqual({
      iridium: 'pc',
      v: 1,
      puerto,
      emparejando: true,
      nombre: 'PC-PRUEBA',
      prueba: null,
    })
  })

  it('emparejada: la prueba coincide con la clave del celular, y el nombre ya no se dice', async () => {
    const e = await celular.emparejar()
    if (e.tipo !== 'emparejando') throw new Error(e.tipo)
    const puerto = await puertoDe()
    const r = await fetch(`http://127.0.0.1:${puerto}/api/emparejar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ codigo: e.codigo, nombre: 'Celular de prueba' }),
    })
    const { clave } = (await r.json()) as { clave: string }
    const [contestada] = await preguntar(puerto, [pregunta()])
    const c = PcEncontrada.parse(contestada)
    expect(c.emparejando).toBe(false)
    expect(c.nombre).toBeNull()
    expect(c.prueba).toBe(await pruebaComoLaApp(clave, RETO))
    expect(c.prueba).not.toBe(await pruebaComoLaApp('otra-clave', RETO))
  })

  it('no contesta lo que no es una pregunta de Iridium', async () => {
    await celular.emparejar()
    const puerto = await puertoDe()
    expect(await preguntar(puerto, ['hola', '{"iridium":"buscar","v":1}', pregunta('x')])).toHaveLength(0)
  })

  it('contesta veinte por segundo como mucho', async () => {
    await celular.emparejar()
    const puerto = await puertoDe()
    const llegadas = await preguntar(
      puerto,
      Array.from({ length: 30 }, () => pregunta()),
      500,
    )
    expect(llegadas).toHaveLength(20)
  })

  it('al cancelar el código (sin celular) se deja de escuchar', async () => {
    await celular.emparejar()
    const puerto = await puertoDe()
    await celular.cancelar()
    expect(await preguntar(puerto, [pregunta()])).toHaveLength(0)
  })
})
