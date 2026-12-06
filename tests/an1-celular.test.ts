// El celular en la PC (frente Android, AN-I1, D-255): las reglas de emparejar (`core/celular.ts`), Tailscale con el
// ejecutable simulado (`infra/tailscale.ts`), `celular.json` y el servidor de verdad en un puerto libre, con pedidos
// reales: sin clave, con la clave quitada, sin las cabeceras de Tailscale, el código vencido, usado o adivinado, otro
// origen y tamaños de más.
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { EstadoCelular } from '../src/compartido/celular'
import type { ListaProyectos, TarjetaProyecto } from '../src/compartido/puente'
import { detalleDeTarjeta, proyectosCelular } from '../src/main/app/celular'
import {
  ALFABETO_CODIGO,
  claveDeCabecera,
  claveValida,
  codigoVigente,
  Freno,
  huellaDeClave,
  INTENTOS_CODIGO,
  idDeProyecto,
  LIMITE_RECHAZOS,
  normalizarCodigo,
  nuevoCodigo,
  origenPermitido,
  probarCodigo,
  VIGENCIA_CODIGO_MS,
  vieneDeTuRed,
} from '../src/main/core/celular'
import { archivoCelular } from '../src/main/infra/celular'
import { crearTailscale, leerEstado, publicaPuerto, tailscaleFalso } from '../src/main/infra/tailscale'
import { Celular, modulosQr, textoQr } from '../src/main/puente/celular'

describe('el código de emparejar', () => {
  it('tiene seis caracteres de un alfabeto de 32 sin O, 0, I ni 1', () => {
    expect(ALFABETO_CODIGO).toHaveLength(32)
    expect(ALFABETO_CODIGO).not.toMatch(/[O0I1]/)
    let n = 0
    const azar = (k: number) => Uint8Array.from({ length: k }, () => n++ * 37)
    for (let i = 0; i < 50; i++) expect(nuevoCodigo(azar)).toMatch(/^[A-HJ-NP-Z2-9]{6}$/)
  })

  it('se compara sin mayúsculas, espacios ni guiones', () => {
    expect(normalizarCodigo(' k7q-4mz ')).toBe('K7Q4MZ')
    expect(probarCodigo(codigoVigente('K7Q4MZ', 0), 'k7q 4mz', 1000).tipo).toBe('ok')
  })

  it('vence a los cinco minutos, y sin código no hay nada que probar', () => {
    const c = codigoVigente('K7Q4MZ', 0)
    expect(probarCodigo(c, 'K7Q4MZ', VIGENCIA_CODIGO_MS - 1).tipo).toBe('ok')
    expect(probarCodigo(c, 'K7Q4MZ', VIGENCIA_CODIGO_MS).tipo).toBe('vencido')
    expect(probarCodigo(null, 'K7Q4MZ', 0).tipo).toBe('sin-codigo')
  })

  it('al quinto intento equivocado se borra', () => {
    let c: ReturnType<typeof codigoVigente> | null = codigoVigente('K7Q4MZ', 0)
    for (let i = 1; i <= INTENTOS_CODIGO; i++) {
      const r = probarCodigo(c, 'AAAAAA', 10)
      expect(r.tipo).toBe('equivocado')
      c = r.queda
      if (i < INTENTOS_CODIGO) expect(c?.fallidos).toBe(i)
    }
    expect(c).toBeNull()
    expect(probarCodigo(c, 'K7Q4MZ', 10).tipo).toBe('sin-codigo')
  })
})

describe('la clave y quién le habla a la PC', () => {
  it('la PC guarda la huella y reconoce la clave por ella', () => {
    const clave = 'a'.repeat(43)
    const huella = huellaDeClave(clave)
    expect(huella).toMatch(/^[0-9a-f]{64}$/)
    expect(huella).not.toContain(clave)
    expect(claveValida(clave, huella)).toBe(true)
    expect(claveValida('b'.repeat(43), huella)).toBe(false)
    expect(claveValida(clave, null)).toBe(false)
  })

  it('lee la clave de Authorization: Bearer', () => {
    expect(claveDeCabecera('Bearer abcdefghijklmnop_-12')).toBe('abcdefghijklmnop_-12')
    expect(claveDeCabecera('Basic abcdefghijklmnop')).toBeNull()
    expect(claveDeCabecera('Bearer corta')).toBeNull()
    expect(claveDeCabecera(undefined)).toBeNull()
  })

  it('solo vale lo que viene por Tailscale con la cuenta de esta PC', () => {
    expect(vieneDeTuRed('Prueba@Ejemplo.com', 'prueba@ejemplo.com')).toBe(true)
    expect(vieneDeTuRed('otra@ejemplo.com', 'prueba@ejemplo.com')).toBe(false)
    expect(vieneDeTuRed(undefined, 'prueba@ejemplo.com')).toBe(false)
    expect(vieneDeTuRed('prueba@ejemplo.com', null)).toBe(false)
  })

  it('acepta la página de la app y lo nativo; rechaza otras páginas', () => {
    expect(origenPermitido(undefined)).toBe(true)
    expect(origenPermitido('https://localhost')).toBe(true)
    expect(origenPermitido('https://sitio.com')).toBe(false)
  })

  it('el proyecto va por un identificador, nunca por su ruta', () => {
    const id = idDeProyecto('C:\\Proyectos\\Alfa')
    expect(id).toMatch(/^[0-9a-f]{16}$/)
    expect(idDeProyecto('c:\\proyectos\\alfa\\')).toBe(id)
    expect(idDeProyecto('C:\\Proyectos\\Beta')).not.toBe(id)
  })

  it('frena los rechazos pasado el límite, hasta el minuto siguiente', () => {
    let ahora = 0
    const f = new Freno(() => ahora)
    for (let i = 0; i < LIMITE_RECHAZOS; i++) f.sumar()
    expect(f.frenado()).toBe(true)
    ahora = 60_000
    expect(f.frenado()).toBe(false)
  })
})

describe('Tailscale', () => {
  const STATUS = JSON.stringify({
    BackendState: 'Running',
    Self: { DNSName: 'pc.red.ts.net.', UserID: 42 },
    User: { '42': { LoginName: 'yo@ejemplo.com' } },
  })

  it('lee si está conectado, el nombre de la PC y la cuenta', () => {
    expect(leerEstado(STATUS)).toEqual({
      tipo: 'conectado',
      nombre: 'pc.red.ts.net',
      cuenta: 'yo@ejemplo.com',
    })
    expect(leerEstado(JSON.stringify({ BackendState: 'NeedsLogin' }))).toEqual({ tipo: 'desconectado' })
    expect(leerEstado('no es json')).toEqual({ tipo: 'desconectado' })
  })

  it('sin el ejecutable, no está instalado; si falla, está desconectado', async () => {
    const sin = crearTailscale(async () => {
      throw Object.assign(new Error('no está'), { code: 'ENOENT' })
    })
    expect(await sin.estado()).toEqual({ tipo: 'sin-instalar' })
    const caido = crearTailscale(async () => {
      throw new Error('failed to connect to local tailscaled')
    })
    expect(await caido.estado()).toEqual({ tipo: 'desconectado' })
  })

  it('publica solo en tu red (serve, nunca funnel) y lo deja de publicar', async () => {
    const corridos: string[][] = []
    const t = crearTailscale(async (args) => {
      corridos.push(args)
      return args[0] === 'serve' && args[1] === 'status'
        ? '{"Web":{"pc:443":{"Handlers":{"/":{"Proxy":"http://127.0.0.1:47322"}}}}}'
        : ''
    })
    expect(await t.publicado(47322)).toBe(true)
    expect(await t.publicado(4732)).toBe(false)
    await t.publicar(47322)
    await t.dejarDePublicar()
    expect(corridos.slice(2)).toEqual([
      ['serve', '--bg', '--https=443', 'http://127.0.0.1:47322'],
      ['serve', '--https=443', 'off'],
    ])
    expect(corridos.flat()).not.toContain('funnel')
    expect(publicaPuerto('{}', 47322)).toBe(false)
  })
})

const tarjeta = (nombre: string, o: Partial<TarjetaProyecto> = {}): TarjetaProyecto => ({
  nombre,
  ruta: `C:\\Proyectos\\${nombre}`,
  inicial: nombre[0] ?? '?',
  estado: 'en-desarrollo',
  descripcion: '',
  archivado: false,
  reemplazadoPor: null,
  icono: null,
  problema: null,
  hito: { numero: 7, nombre: 'Construcción', proximoPaso: 'Seguir' },
  preguntas: { sinResponder: 2, frenan: 1, respondidas: 0 },
  revision: 0,
  skills: 0,
  framework: null,
  ultimoCambio: null,
  ...o,
})

describe('lo que ve el celular', () => {
  it('la fila dice el frente y su paso, o el hito, o el Próximo paso', () => {
    expect(detalleDeTarjeta(tarjeta('Alfa'))).toBe('7 — Construcción')
    expect(
      detalleDeTarjeta(
        tarjeta('Beta', {
          hito: {
            numero: 10,
            nombre: 'Operación',
            proximoPaso: null,
            frente: { nombre: 'Celular', paso: '4. UX' },
          },
        }),
      ),
    ).toBe('Celular · 4. UX')
    expect(detalleDeTarjeta(tarjeta('Gamma', { hito: null, descripcion: 'Una app' }))).toBe('Una app')
  })

  it('la grilla sin rutas, en el mismo orden', () => {
    const lista: ListaProyectos = {
      tipo: 'lista',
      raiz: 'C:\\Proyectos',
      proyectos: [tarjeta('Alfa'), tarjeta('Beta')],
      iridium: { carpeta: '', ideas: null, skills: null, mudanza: null },
    }
    const r = proyectosCelular(lista)
    expect(r.proyectos.map((p) => p.nombre)).toEqual(['Alfa', 'Beta'])
    expect(r.proyectos[0]?.preguntas).toEqual({ sinResponder: 2, frenan: 1 })
    expect(JSON.stringify(r)).not.toContain('Proyectos\\\\')
  })
})

describe('celular.json', () => {
  let dir: string
  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'iridium-celular-'))
  })
  afterEach(() => rm(dir, { recursive: true, force: true }))

  it('guarda el celular y lo vuelve a leer; roto o sin archivo, no hay celular', async () => {
    const a = archivoCelular(join(dir, 'celular.json'))
    expect(await a.leer()).toBeNull()
    const c = {
      nombre: 'Pixel',
      modelo: null,
      huella: 'f'.repeat(64),
      emparejado: '2026-12-06T10:00:00.000Z',
      visto: null,
    }
    await a.guardar(c)
    expect(await a.leer()).toEqual(c)
    await writeFile(join(dir, 'celular.json'), '{ roto')
    expect(await a.leer()).toBeNull()
  })
})

describe('el QR', () => {
  it('lleva a qué PC hablar y el código', () => {
    expect(textoQr('pc.red.ts.net', 'K7Q4MZ')).toBe('iridium://emparejar?pc=pc.red.ts.net&codigo=K7Q4MZ')
    const m = modulosQr(textoQr('pc.red.ts.net', 'K7Q4MZ'))
    expect(m.length).toBeGreaterThanOrEqual(21)
    expect(m.every((fila) => fila.length === m.length)).toBe(true)
    // La esquina de arriba a la izquierda es el ojo del QR: oscura.
    expect(m[0]?.[0]).toBe(true)
  })
})

describe('el servidor del celular, con pedidos reales', () => {
  let dir: string
  let ahora: number
  let celular: Celular
  let estados: EstadoCelular[]
  let registro: string[]
  let tailscale: ReturnType<typeof tailscaleFalso>
  let puerto: number
  const CUENTA = { 'Tailscale-User-Login': 'prueba@ejemplo.com' }

  const crear = (como = 'falso') => {
    tailscale = tailscaleFalso(como)
    return new Celular({
      archivo: archivoCelular(join(dir, 'celular.json')),
      tailscale,
      puerto: 0,
      version: '9.9.9',
      proyectos: async () => ({
        tipo: 'lista',
        raiz: 'C:\\Proyectos',
        proyectos: [tarjeta('Alfa')],
        iridium: { carpeta: '', ideas: null, skills: null, mudanza: null },
      }),
      alCambio: (e) => estados.push(e),
      registrar: (t) => registro.push(t),
      reloj: () => ahora,
    })
  }

  const url = (ruta: string) => `http://127.0.0.1:${puerto}${ruta}`
  const pedir = (ruta: string, o: RequestInit & { headers?: Record<string, string> } = {}) =>
    fetch(url(ruta), { ...o, headers: { ...CUENTA, ...o.headers } })
  const emparejarCon = (codigo: string, extra: Record<string, string> = {}) =>
    pedir('/api/emparejar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...extra },
      body: JSON.stringify({ codigo, nombre: 'Pixel de prueba', modelo: 'Pixel 8' }),
    })

  /** Toca Emparejar y devuelve el código a la vista y el puerto del servidor. */
  const mostrarCodigo = async () => {
    const e = await celular.emparejar()
    if (e.tipo !== 'emparejando') throw new Error(`no quedó emparejando: ${e.tipo}`)
    // El servidor de las pruebas escucha en un puerto libre: se lo saca de lo publicado.
    puerto = (celular as unknown as { servidor: { puerto: number } }).servidor.puerto
    return e
  }

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'iridium-celular-'))
    ahora = Date.parse('2026-12-06T10:00:00Z')
    estados = []
    registro = []
    celular = crear()
  })
  afterEach(async () => {
    await celular.cerrar()
    await rm(dir, { recursive: true, force: true })
  })

  it('sin Tailscale no ofrece emparejar ni abre nada', async () => {
    celular = crear('no')
    expect(await celular.estado()).toEqual({ tipo: 'sin-tailscale', motivo: 'sin-instalar' })
    expect(await celular.emparejar()).toEqual({ tipo: 'sin-tailscale', motivo: 'sin-instalar' })
    celular = crear('desconectado')
    expect(await celular.estado()).toEqual({ tipo: 'sin-tailscale', motivo: 'desconectado' })
  })

  it('emparejar: el código abre y publica el servidor, y cambia por una clave de la que la PC guarda la huella', async () => {
    expect((await celular.estado()).tipo).toBe('listo')
    const e = await mostrarCodigo()
    expect(e.pc).toBe('pc-prueba.red-prueba.ts.net')
    expect(e.vence).toBe(ahora + VIGENCIA_CODIGO_MS)
    expect(await tailscale.publicado(puerto)).toBe(true)

    const r = await emparejarCon(e.codigo.toLowerCase())
    expect(r.status).toBe(200)
    const { clave, pc } = (await r.json()) as { clave: string; pc: string }
    expect(clave).toMatch(/^[A-Za-z0-9_-]{43}$/)
    expect(pc).toBe('pc-prueba.red-prueba.ts.net')

    const archivo = await readFile(join(dir, 'celular.json'), 'utf8')
    expect(archivo).not.toContain(clave)
    expect(archivo).toContain(huellaDeClave(clave))
    const ahoraEs = await celular.estado()
    expect(ahoraEs.tipo).toBe('emparejado')
    if (ahoraEs.tipo === 'emparejado')
      expect(ahoraEs.celular).toMatchObject({ nombre: 'Pixel de prueba', modelo: 'Pixel 8' })
    expect(registro).toContain('Celular: emparejado Pixel de prueba')

    // El código ya se usó; y hay un solo celular por PC.
    expect((await emparejarCon(e.codigo)).status).toBe(409)

    // Con la clave: la PC responde y da la grilla, sin rutas.
    const yo = await pedir('/api/yo', { headers: { Authorization: `Bearer ${clave}` } })
    expect(yo.status).toBe(200)
    expect(await yo.json()).toEqual({
      pc: 'pc-prueba.red-prueba.ts.net',
      version: '9.9.9',
      celular: 'Pixel de prueba',
    })
    const p = await pedir('/api/proyectos', { headers: { Authorization: `Bearer ${clave}` } })
    const lista = (await p.json()) as { proyectos: { id: string; nombre: string }[] }
    expect(lista.proyectos.map((x) => x.nombre)).toEqual(['Alfa'])
    expect(lista.proyectos[0]?.id).toBe(idDeProyecto('C:\\Proyectos\\Alfa'))
    expect(JSON.stringify(lista)).not.toContain('Proyectos')
  })

  it('sin clave, con otra clave o sin venir por Tailscale con tu cuenta, no entra', async () => {
    const e = await mostrarCodigo()
    const { clave } = (await (await emparejarCon(e.codigo)).json()) as { clave: string }

    expect((await pedir('/api/yo')).status).toBe(401)
    expect((await pedir('/api/yo', { headers: { Authorization: `Bearer ${'x'.repeat(43)}` } })).status).toBe(
      401,
    )
    // Sin la cabecera que agrega `tailscale serve`, o con otra cuenta, aunque traiga la clave.
    expect((await fetch(url('/api/yo'), { headers: { Authorization: `Bearer ${clave}` } })).status).toBe(403)
    expect(
      (
        await fetch(url('/api/yo'), {
          headers: { Authorization: `Bearer ${clave}`, 'Tailscale-User-Login': 'otra@ejemplo.com' },
        })
      ).status,
    ).toBe(403)
    expect(registro.some((t) => t.includes('no viene por Tailscale'))).toBe(true)
  })

  it('el código equivocado suma intentos y al quinto se borra; vencido, no vale', async () => {
    let e = await mostrarCodigo()
    const otro = e.codigo === 'AAAAAA' ? 'BBBBBB' : 'AAAAAA'
    for (let i = 0; i < INTENTOS_CODIGO; i++) {
      const r = await emparejarCon(otro)
      expect(r.status).toBe(400)
      expect(await r.json()).toEqual({ motivo: 'equivocado' })
    }
    // Borrado: ni el bueno sirve, y la PC vuelve a ofrecer Emparejar.
    expect(await (await emparejarCon(e.codigo)).json()).toEqual({ motivo: 'sin-codigo' })
    await new Promise((r) => setTimeout(r, 50))
    expect(estados.at(-1)?.tipo).toBe('listo')

    e = await mostrarCodigo()
    ahora += VIGENCIA_CODIGO_MS
    const vencido = await emparejarCon(e.codigo)
    expect(vencido.status).toBe(410)
    expect(await vencido.json()).toEqual({ motivo: 'vencido' })
  })

  it('Cancelar borra el código y cierra el servidor si no hay celular', async () => {
    await mostrarCodigo()
    expect((await celular.cancelar()).tipo).toBe('listo')
    expect(await tailscale.publicado(puerto)).toBe(false)
    await expect(emparejarCon('AAAAAA')).rejects.toThrow()
  })

  it('Quitar le corta el acceso al instante: la conexión de eventos se corta y el próximo pedido dice «no emparejado»', async () => {
    const e = await mostrarCodigo()
    const { clave } = (await (await emparejarCon(e.codigo)).json()) as { clave: string }
    const auth = { Authorization: `Bearer ${clave}` }

    const eventos = await pedir('/api/eventos', { headers: auth })
    expect(eventos.headers.get('content-type')).toContain('text/event-stream')
    const lector = eventos.body?.getReader()
    if (!lector) throw new Error('sin cuerpo')
    const texto = new TextDecoder()
    expect(texto.decode((await lector.read()).value)).toContain(': hola')
    celular.avisar({ que: 'proyectos' })
    expect(texto.decode((await lector.read()).value)).toBe('event: cambio\ndata: {"que":"proyectos"}\n\n')

    const quitado = await celular.quitar()
    expect(quitado.tipo).toBe('listo')
    expect((await lector.read()).done).toBe(true)
    const r = await pedir('/api/yo', { headers: auth })
    expect(r.status).toBe(401)
    expect(await r.json()).toEqual({ motivo: 'no-emparejado' })
    expect(JSON.parse(await readFile(join(dir, 'celular.json'), 'utf8'))).toEqual({ celular: null })
  })

  it('al abrir Iridium con un celular, el servidor arranca y se vuelve a publicar', async () => {
    const e = await mostrarCodigo()
    await emparejarCon(e.codigo)
    await celular.cerrar()
    celular = crear()
    await celular.arrancar()
    puerto = (celular as unknown as { servidor: { puerto: number } }).servidor.puerto
    expect(await tailscale.publicado(puerto)).toBe(true)
    expect((await celular.estado()).tipo).toBe('emparejado')
  })

  it('rechaza otras páginas, pedidos de más, formas raras y, con muchos rechazos, frena', async () => {
    const e = await mostrarCodigo()
    expect((await pedir('/api/yo', { headers: { Origin: 'https://sitio.com' } })).status).toBe(403)
    const previo = await pedir('/api/yo', {
      method: 'OPTIONS',
      headers: { Origin: 'https://localhost', 'Access-Control-Request-Headers': 'authorization' },
    })
    expect(previo.status).toBe(204)
    expect(previo.headers.get('access-control-allow-origin')).toBe('https://localhost')

    const grande = await pedir('/api/emparejar', {
      method: 'POST',
      body: JSON.stringify({ codigo: e.codigo, nombre: 'x'.repeat(20_000) }),
    })
    expect(grande.status).toBe(413)
    const rara = await pedir('/api/emparejar', {
      method: 'POST',
      body: JSON.stringify({ codigo: e.codigo, nombre: 'Pixel', ruta: 'C:\\' }),
    })
    expect(rara.status).toBe(400)
    expect((await pedir('/api/emparejar')).status).toBe(405)
    expect((await pedir('/api/otra')).status).toBe(401)
    expect((await pedir('/nada')).status).toBe(404)

    for (let i = 0; i < LIMITE_RECHAZOS; i++) await pedir('/api/yo')
    expect((await pedir('/api/yo')).status).toBe(429)
    // El código no se gastó con los rechazos, pero hay que esperar al minuto siguiente.
    expect((await emparejarCon(e.codigo)).status).toBe(429)
    ahora += 60_000
    expect((await emparejarCon(e.codigo)).status).toBe(200)
  })
})
