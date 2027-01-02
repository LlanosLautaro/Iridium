// El celular en la PC (frente Android, AN-I1, D-255 y D-297): las reglas de emparejar (`core/celular.ts`), la red de la
// casa (`infra/red-local.ts`), `celular.json` y el servidor de verdad en un puerto libre, con pedidos reales: sin clave,
// con la clave quitada, el código vencido, usado o adivinado, otro origen y tamaños de más.
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { EstadoCelular } from '../src/compartido/celular'
import type { ListaProyectos, PendienteVista, TarjetaProyecto } from '../src/compartido/puente'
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
} from '../src/main/core/celular'
import { archivoCelular } from '../src/main/infra/celular'
import { direccionesDeLaCasa, esPrivada, redFalsa, vieneDeLaCasa } from '../src/main/infra/red-local'
import { Celular, direccionALaVista, modulosQr, textoQr } from '../src/main/puente/celular'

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

describe('la red de la casa', () => {
  it('reconoce las direcciones privadas', () => {
    for (const ip of ['192.168.1.34', '10.0.0.5', '172.16.0.1', '172.31.255.1'])
      expect(esPrivada(ip)).toBe(true)
    for (const ip of ['8.8.8.8', '172.32.0.1', '100.64.0.1', '192.169.0.1', 'fe80::1'])
      expect(esPrivada(ip)).toBe(false)
  })

  it('solo atiende pedidos de la casa: privadas, la misma PC y enlace local; nunca una pública', () => {
    for (const ip of ['192.168.1.20', '::ffff:192.168.1.20', '127.0.0.1', '::1', 'fe80::a1b2', '169.254.3.4'])
      expect(vieneDeLaCasa(ip)).toBe(true)
    for (const ip of ['8.8.8.8', '::ffff:200.1.2.3', '100.101.102.103', '2800:810::1', undefined])
      expect(vieneDeLaCasa(ip)).toBe(false)
  })

  it('elige las direcciones de la Wi-Fi y el cable, sin las redes virtuales', () => {
    const i = (nombre: string, direccion: string, familia = 'IPv4', interna = false) => ({
      nombre,
      direccion,
      familia,
      interna,
    })
    expect(
      direccionesDeLaCasa([
        i('vEthernet (WSL)', '172.20.0.1'),
        i('Loopback Pseudo-Interface 1', '127.0.0.1', 'IPv4', true),
        i('Ethernet', '10.0.0.7'),
        i('Wi-Fi', '192.168.1.34'),
        i('Wi-Fi', 'fe80::1', 'IPv6'),
        i('Tailscale', '100.101.102.103'),
        i('VirtualBox Host-Only Network', '192.168.56.1'),
      ]),
    ).toEqual(['192.168.1.34', '10.0.0.7'])
    expect(direccionesDeLaCasa([i('Tailscale', '100.101.102.103')])).toEqual([])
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

const pendiente = (codigo: string, pregunta: string, o: Partial<PendienteVista> = {}): PendienteVista => ({
  codigo,
  pregunta,
  tipo: 'decisión',
  frena: false,
  estado: 'sin-responder',
  contextoHtml: '',
  decideHtml: '',
  citas: [],
  opciones: [],
  puntos: [],
  puntosHtml: [],
  scripts: [],
  seDecide: null,
  citado: { maquetas: [], capturas: [], plugins: [], dibujos: [], sitios: [] },
  junto: { puntos: [], opciones: [] },
  aProposito: false,
  borrador: { opcion: null, texto: '', puntos: [] } as unknown as PendienteVista['borrador'],
  imagenes: {},
  huella: '',
  frente: null,
  provisional: false,
  paraProbar: false,
  enPausa: false,
  ...o,
})

describe('lo que ve el celular', () => {
  it('la fila dice el estado y el tipo, nunca el hito, el frente ni el Próximo paso (D-408)', () => {
    const hito = {
      numero: 10,
      nombre: 'Operación',
      proximoPaso: 'Seguir',
      frente: { nombre: 'Celular', paso: '4. UX' },
    }
    expect(detalleDeTarjeta(tarjeta('Alfa', { estado: 'en-desarrollo', tipo: 'app', hito }))).toBe(
      'en desarrollo · app',
    )
    expect(detalleDeTarjeta(tarjeta('Beta', { estado: 'en-uso', tipo: 'espacio', hito }))).toBe(
      'en uso · espacio',
    )
    // Una carpeta simple no es una app; sin ficha no hay nada que decir.
    expect(detalleDeTarjeta(tarjeta('Gamma', { estado: 'en-uso', tipo: 'app', hito: null }))).toBe('en uso')
    // Tampoco con un tipo escrito a mano en su ficha.
    expect(
      detalleDeTarjeta(tarjeta('Épsilon', { estado: 'en-uso', tipo: 'juego', hito: null, framework: null })),
    ).toBe('en uso')
    expect(detalleDeTarjeta(tarjeta('Delta', { estado: null, hito }))).toBeNull()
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
      cifrado: false,
    }
    await a.guardar(c)
    expect(await a.leer()).toEqual(c)
    await writeFile(join(dir, 'celular.json'), '{ roto')
    expect(await a.leer()).toBeNull()
  })
})

describe('el QR', () => {
  it('lleva las direcciones de la PC con su puerto, el código y su nombre', () => {
    expect(textoQr(['192.168.1.34', '10.0.0.7'], 47322, 'K7Q4MZ', 'ESCRITORIO')).toBe(
      'iridium://emparejar?pc=192.168.1.34%3A47322%2C10.0.0.7%3A47322&codigo=K7Q4MZ&nombre=ESCRITORIO',
    )
    expect(direccionALaVista('192.168.1.34', 47322)).toBe('192.168.1.34')
    expect(direccionALaVista('192.168.1.34', 50000)).toBe('192.168.1.34:50000')
    const m = modulosQr(textoQr(['192.168.1.34'], 47322, 'K7Q4MZ', 'ESCRITORIO'))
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
  let puerto: number

  const crear = (como = 'falso') =>
    new Celular({
      archivo: archivoCelular(join(dir, 'celular.json')),
      red: redFalsa(como),
      puerto: 0,
      version: '9.9.9',
      proyectos: async () => ({
        tipo: 'lista',
        raiz: 'C:\\Proyectos',
        proyectos: [tarjeta('Alfa')],
        iridium: { carpeta: '', ideas: null, skills: null, mudanza: null },
      }),
      preguntas: async (ruta) => ({
        tipo: 'ok',
        ruta,
        pendientes: [
          pendiente('Q-7', '¿Lista o grilla?', { frena: true }),
          pendiente('Q-8', 'Probá la primera versión', { tipo: 'prueba', frente: 'Compartir' }),
          pendiente('Q-9', 'Para más adelante', { enPausa: true }),
        ],
      }),
      responder: async () => ({ tipo: 'no-esta' }),
      ideas: async () => ({ tipo: 'ok', ideas: [] }),
      anotar: async () => ({ tipo: 'error', mensaje: 'sin ideas' }),
      alCambio: (e) => estados.push(e),
      registrar: (t) => registro.push(t),
      reloj: () => ahora,
    })

  const url = (ruta: string) => `http://127.0.0.1:${puerto}${ruta}`
  const pedir = (ruta: string, o: RequestInit & { headers?: Record<string, string> } = {}) =>
    fetch(url(ruta), o)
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
    // El servidor de las pruebas escucha en un puerto libre: se lo saca del servidor.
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

  it('sin red no ofrece emparejar ni abre nada', async () => {
    celular = crear('no')
    expect(await celular.estado()).toEqual({ tipo: 'sin-red' })
    expect(await celular.emparejar()).toEqual({ tipo: 'sin-red' })
    expect((celular as unknown as { servidor: unknown }).servidor).toBeNull()
  })

  it('emparejar: el código abre el servidor y cambia por una clave de la que la PC guarda la huella', async () => {
    expect((await celular.estado()).tipo).toBe('listo')
    const e = await mostrarCodigo()
    expect(e.pc).toBe('PC-PRUEBA')
    expect(e.direccion).toBe(`127.0.0.1:${puerto}`)
    expect(e.vence).toBe(ahora + VIGENCIA_CODIGO_MS)

    const r = await emparejarCon(e.codigo.toLowerCase())
    expect(r.status).toBe(200)
    const { clave, pc } = (await r.json()) as { clave: string; pc: string }
    expect(clave).toMatch(/^[A-Za-z0-9_-]{43}$/)
    expect(pc).toBe('PC-PRUEBA')

    const archivo = await readFile(join(dir, 'celular.json'), 'utf8')
    expect(archivo).not.toContain(clave)
    expect(archivo).toContain(huellaDeClave(clave))
    const ahoraEs = await celular.estado()
    expect(ahoraEs.tipo).toBe('emparejado')
    if (ahoraEs.tipo === 'emparejado')
      expect(ahoraEs.celular).toMatchObject({ nombre: 'Pixel de prueba', modelo: 'Pixel 8' })
    expect(registro).toContain('Celular: emparejado Pixel de prueba (sin cifrar)')

    // El código ya se usó; y hay un solo celular por PC.
    expect((await emparejarCon(e.codigo)).status).toBe(409)

    // Con la clave: la PC responde y da la grilla, sin rutas.
    const yo = await pedir('/api/yo', { headers: { Authorization: `Bearer ${clave}` } })
    expect(yo.status).toBe(200)
    expect(await yo.json()).toEqual({
      pc: 'PC-PRUEBA',
      version: '9.9.9',
      celular: 'Pixel de prueba',
    })
    const p = await pedir('/api/proyectos', { headers: { Authorization: `Bearer ${clave}` } })
    const lista = (await p.json()) as { proyectos: { id: string; nombre: string }[] }
    expect(lista.proyectos.map((x) => x.nombre)).toEqual(['Alfa'])
    expect(lista.proyectos[0]?.id).toBe(idDeProyecto('C:\\Proyectos\\Alfa'))
    expect(JSON.stringify(lista)).not.toContain('Proyectos')

    // Un proyecto por dentro: el Próximo paso y lo que te espera, sin lo que está en pausa.
    const uno = await pedir(`/api/proyectos/${lista.proyectos[0]?.id}`, {
      headers: { Authorization: `Bearer ${clave}` },
    })
    expect(uno.status).toBe(200)
    const abierto = (await uno.json()) as { proximoPaso: string; preguntas: { codigo: string }[] }
    expect(abierto.proximoPaso).toBe('Seguir')
    expect(abierto.preguntas.map((q) => q.codigo)).toEqual(['Q-7', 'Q-8'])
    expect(JSON.stringify(abierto)).not.toContain('Proyectos')
    const otro = await pedir(`/api/proyectos/${'0'.repeat(16)}`, {
      headers: { Authorization: `Bearer ${clave}` },
    })
    expect(otro.status).toBe(404)
  })

  it('sin clave o con otra clave, no entra', async () => {
    const e = await mostrarCodigo()
    await emparejarCon(e.codigo)
    expect((await pedir('/api/yo')).status).toBe(401)
    expect((await pedir('/api/yo', { headers: { Authorization: `Bearer ${'x'.repeat(43)}` } })).status).toBe(
      401,
    )
    expect(registro.some((t) => t.includes('sin clave'))).toBe(true)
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

  it('al abrir Iridium con un celular, el servidor arranca solo', async () => {
    const e = await mostrarCodigo()
    await emparejarCon(e.codigo)
    await celular.cerrar()
    celular = crear()
    await celular.arrancar()
    puerto = (celular as unknown as { servidor: { puerto: number } }).servidor.puerto
    expect(puerto).toBeGreaterThan(0)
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
      body: JSON.stringify({ codigo: e.codigo, nombre: 'x'.repeat(200_000) }),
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

// T-210: la app del celular lleva el ícono de Iridium y arranca en negro, no con lo de Capacitor (que `cap` no pisa,
// pero un `cap add` de nuevo sí).
describe('el ícono y el arranque de la app del celular', () => {
  const res = join('movil', 'android', 'app', 'src', 'main', 'res')
  const leer = (archivo: string) => readFile(join(res, archivo), 'utf8')

  it('el ícono adaptable usa la brújula y el fondo de Iridium, con su versión de un color', async () => {
    const svg = await readFile('.proyecto-icono.svg', 'utf8')
    for (const archivo of ['mipmap-anydpi-v26/ic_launcher.xml', 'mipmap-anydpi-v26/ic_launcher_round.xml']) {
      const icono = await leer(archivo)
      expect(icono).toContain('@drawable/ic_launcher_foreground')
      expect(icono).toContain('@drawable/ic_launcher_monochrome')
    }
    const frente = await leer('drawable/ic_launcher_foreground.xml')
    const fondo = await leer('drawable/ic_launcher_background.xml')
    for (const color of ['#2ee6a6', '#a6f5d9']) {
      expect(svg).toContain(color)
      expect(frente.toLowerCase()).toContain(color)
    }
    for (const color of ['#0e3329', '#071a15']) expect(fondo.toLowerCase()).toContain(color)
  })

  it('arranca en negro con la brújula, sin las imágenes de Capacitor', async () => {
    const estilos = await leer('values/styles.xml')
    expect(estilos).toContain('<item name="windowSplashScreenBackground">#000000</item>')
    expect(estilos).toContain('@drawable/ic_launcher_foreground')
    expect(await leer('drawable/splash.xml')).toContain('#000000')
    await expect(readFile(join(res, 'drawable', 'splash.png'))).rejects.toThrow()
    await expect(readFile(join(res, 'mipmap-xxxhdpi', 'ic_launcher.png'))).rejects.toThrow()
  })
})
