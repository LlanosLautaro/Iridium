// Enlaces (frente Enlaces, EN-I1; `modulos/enlaces/diseno-tecnico.md` › Pruebas): las reglas de las direcciones, los
// estados con su historia, los filtros, emparejar proyectos, la mudanza del plugin con sus etiquetas y el guardado en
// la carpeta Ideas (con carpetas temporales). Proyectos y enlaces inventados (D-082).
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { pasoDeEnlaces } from '../src/compartido/en-vivo'
import {
  claveDe,
  cuentasDe,
  destinoDeEtiqueta,
  detalleDeFila,
  direccionesDe,
  esDireccion,
  filtrarEnlaces,
  masEnHistorial,
  SIN_PROYECTO,
  tituloDe,
} from '../src/compartido/enlaces'
import type { EnlacesDeIdeas } from '../src/compartido/ideas'
import { detalleParaRevisar } from '../src/compartido/ideas'
import { ideasCelular } from '../src/main/app/celular'
import { Enlaces, fuentesDelPlugin, huellaDeProyecto, type TituloDeSitio } from '../src/main/app/enlaces'
import { cerrarMudados, enlacesDeAntes } from '../src/main/app/enlaces-de-ideas'
import { lugarDeProyecto, lugarDeSueltas } from '../src/main/app/ideas'
import * as r from '../src/main/core/enlaces'
import {
  mudarPlugin,
  ordenarEtiquetas,
  proyectoDeDestino,
  tablaDeEtiquetas,
} from '../src/main/core/enlaces-mudanza'
import { hayInternet, nadieContesto, traerPagina } from '../src/main/infra/vista-previa'

const T0 = new Date(2026, 11, 20, 10, 0, 0).getTime()
const PROYECTOS = [
  { carpeta: 'Alfa', nombre: 'Alfa' },
  { carpeta: 'beta-app', nombre: 'Beta', otroNombre: 'beta-app' },
  { carpeta: 'Gamma', nombre: 'Gamma' },
  { carpeta: 'Iri', nombre: 'Iridium' },
]

describe('la clave de una dirección (EN-2)', () => {
  it('http/https, www., mayúsculas del dominio, la barra, el # vacío y el seguimiento no cambian el enlace', () => {
    const k = claveDe('https://github.com/tldraw/tldraw')
    for (const u of [
      'http://github.com/tldraw/tldraw/',
      'https://WWW.GitHub.com/tldraw/tldraw#',
      'https://github.com/tldraw/tldraw?utm_source=x&utm_medium=y',
      'https://github.com/tldraw/tldraw?fbclid=abc',
      'https://github.com/tldraw/tldraw?si=123&ref=hn',
    ])
      expect(claveDe(u), u).toBe(k)
  })
  it('otro camino u otro parámetro de verdad sí cambian', () => {
    expect(claveDe('https://a.org/x')).not.toBe(claveDe('https://a.org/y'))
    expect(claveDe('https://a.org/x?page=2')).not.toBe(claveDe('https://a.org/x?page=3'))
    expect(claveDe('https://a.org/x?page=2&utm_x=1')).toBe(claveDe('https://a.org/x?page=2'))
  })
  it('saca las direcciones de un texto sin lo que queda pegado de la frase', () => {
    expect(direccionesDe('mirá (https://a.org/x). y https://b.org/y, también https://a.org/x/')).toEqual([
      'https://a.org/x',
      'https://b.org/y',
    ])
    expect(direccionesDe('nada acá')).toEqual([])
    expect(esDireccion(' https://a.org/x ')).toBe(true)
    expect(esDireccion('buscar pizarra')).toBe(false)
  })
})

describe('anotar y los estados (EN-1, EN-5, EN-11)', () => {
  it('uno nuevo va primero en por ver; uno que ya está no se repite y dice dónde está', () => {
    let a = r.archivoVacio()
    let x = r.anotar(a, 'https://a.org/uno', T0)
    expect(x.resultado.tipo).toBe('nuevo')
    a = x.archivo
    a = r.anotar(a, 'https://b.org/dos', T0 + 1000).archivo
    expect(a.enlaces.map((e) => e.url)).toEqual(['https://b.org/dos', 'https://a.org/uno'])
    x = r.anotar(a, 'http://www.a.org/uno/', T0 + 2000)
    expect(x.resultado.tipo).toBe('ya-estaba')
    expect(x.archivo.enlaces).toHaveLength(2)
  })

  it('pegar en Ideas de un proyecto suma ese proyecto al que ya estaba (EN-8)', () => {
    let a = r.anotar(r.archivoVacio(), 'https://a.org/uno', T0).archivo
    const x = r.anotar(a, 'https://a.org/uno', T0 + 1, { carpeta: 'Alfa', nombre: 'Alfa' })
    a = x.archivo
    expect(a.enlaces[0]?.proyectos).toEqual([{ carpeta: 'Alfa', nombre: 'Alfa' }])
    expect(a.enlaces[0]?.deUsuario).toContain('proyectos')
  })

  it('visto, en uso, al historial con su porqué y de vuelta, sin perder las fechas', () => {
    let a = r.anotar(r.archivoVacio(), 'https://a.org/uno', T0).archivo
    const id = a.enlaces[0]?.id ?? ''
    a = r.marcarAbierto(a, id, T0 + 1000)
    expect(a.enlaces[0]?.estado).toBe('visto')
    expect(a.enlaces[0]?.visto).toBe(r.fechaDe(T0 + 1000))
    a = r.cambiarEstado(a, id, 'en-uso', T0 + 2000)
    a = r.cambiarEstado(a, id, 'descartado', T0 + 3000, '  pide cuenta  ')
    expect(a.enlaces[0]).toMatchObject({ estado: 'descartado', porque: 'pide cuenta' })
    // Del historial no se pasa a en uso: solo se vuelve a mirar.
    expect(r.cambiarEstado(a, id, 'en-uso', T0 + 3500)).toBe(a)
    a = r.cambiarEstado(a, id, 'por-ver', T0 + 4000)
    const e = a.enlaces[0]
    expect(e?.estado).toBe('por-ver')
    expect(e?.historia.map((h) => h.estado)).toEqual(['en-uso', 'descartado', 'por-ver'])
    expect(e?.historia[1]?.porque).toBe('pide cuenta')
    expect(e?.visto).toBe(r.fechaDe(T0 + 1000))
    // Uno que vuelve a aparecer desde el historial lo dice (EN-2).
    a = r.cambiarEstado(a, id, 'absorbido', T0 + 5000, 'T-12')
    expect(r.anotar(a, 'https://a.org/uno', T0 + 6000).resultado.tipo).toBe('historial')
  })

  it('lo que cambia el usuario queda suyo y suma al vocabulario', () => {
    let a = r.anotar(r.archivoVacio(), 'https://a.org/uno', T0).archivo
    const id = a.enlaces[0]?.id ?? ''
    a = r.cambiar(
      a,
      id,
      { tipo: 'Juguete', temas: ['pizarras', 'pizarras', ' diseño '], nota: 'mirar' },
      T0 + 1,
    )
    expect(a.enlaces[0]).toMatchObject({ tipo: 'Juguete', temas: ['pizarras', 'diseño'], nota: 'mirar' })
    expect(a.enlaces[0]?.deUsuario).toEqual(expect.arrayContaining(['tipo', 'temas', 'nota']))
    expect(a.vocabulario.tipos).toContain('Juguete')
    expect(a.vocabulario.temas).toEqual(expect.arrayContaining(['pizarras', 'diseño']))
    // El título del sitio no pisa uno puesto a mano.
    a = r.cambiar(a, id, { titulo: 'El mío' }, T0 + 2)
    expect(r.ponerTitulo(a, id, 'El del sitio').enlaces[0]?.titulo).toBe('El mío')
  })
})

describe('los filtros y la búsqueda (EN-6)', () => {
  const base = () => {
    let a = r.archivoVacio()
    for (const [i, u] of [
      'https://a.org/pizarra',
      'https://b.org/notas',
      'https://c.org/pizarras-viejas',
    ].entries())
      a = r.anotar(a, u, T0 + i * 1000).archivo
    const [c, b] = a.enlaces
    a = r.cambiar(a, b?.id ?? '', { proyectos: [{ carpeta: 'Alfa', nombre: 'Alfa' }], temas: ['notas'] }, T0)
    a = r.cambiarEstado(a, c?.id ?? '', 'descartado', T0 + 9000, 'viejo')
    return a
  }
  it('cuenta cada filtro y lo más nuevo va arriba', () => {
    const a = base()
    expect(cuentasDe(a.enlaces)).toEqual({ 'por-ver': 2, vistos: 0, 'en-uso': 0, todos: 2, historial: 1 })
    const vista = filtrarEnlaces(a.enlaces, 'por-ver', { texto: '', proyecto: '', etiqueta: '' })
    expect(vista.map((e) => e.url)).toEqual(['https://b.org/notas', 'https://a.org/pizarra'])
  })
  it('busca en el título, la nota y la dirección, por proyecto y etiqueta; avisa lo del historial', () => {
    const a = base()
    const b = { texto: 'PIZARRA', proyecto: '', etiqueta: '' }
    expect(filtrarEnlaces(a.enlaces, 'todos', b).map((e) => e.url)).toEqual(['https://a.org/pizarra'])
    expect(masEnHistorial(a.enlaces, 'todos', b)).toBe(1)
    expect(filtrarEnlaces(a.enlaces, 'todos', { texto: '', proyecto: 'Alfa', etiqueta: '' })).toHaveLength(1)
    expect(
      filtrarEnlaces(a.enlaces, 'todos', { texto: '', proyecto: SIN_PROYECTO, etiqueta: '' }),
    ).toHaveLength(1)
    expect(
      filtrarEnlaces(a.enlaces, 'todos', { texto: '', proyecto: '', etiqueta: 'tema:notas' }),
    ).toHaveLength(1)
  })
  it('uno que pasó a visto sigue a la vista en «Por ver» mientras se mira (EN-5)', () => {
    let a = base()
    const id = a.enlaces[0]?.id ?? ''
    a = r.marcarAbierto(a, id, T0 + 10_000)
    const b = { texto: '', proyecto: '', etiqueta: '' }
    expect(filtrarEnlaces(a.enlaces, 'por-ver', b).some((e) => e.id === id)).toBe(false)
    expect(filtrarEnlaces(a.enlaces, 'por-ver', b, new Set([id])).some((e) => e.id === id)).toBe(true)
  })
  it('la fila dice el tipo y los temas, o que falta el resumen; sin título, la dirección una sola vez', () => {
    const a = base()
    const e = a.enlaces.find((x) => x.url === 'https://b.org/notas')
    expect(e && detalleDeFila(e)).toBe('notas')
    const sin = a.enlaces.find((x) => x.url === 'https://a.org/pizarra')
    expect(sin && detalleDeFila(sin)).toBe('sin resumen todavía')
    expect(sin && tituloDe(sin)).toBe('a.org/pizarra')
    // Con título, el sitio va debajo; y lo que solo dice de dónde se vino no se muestra (T-308).
    expect(e && detalleDeFila({ ...e, titulo: 'Notas' })).toBe('b.org · notas')
    expect(tituloDe({ titulo: '', url: 'https://www.c.org/x/?utm_source=a&id=7&utm_medium=b' })).toBe(
      'c.org/x?id=7',
    )
  })
})

describe('los proyectos de un enlace (diseño técnico › Los proyectos de un enlace)', () => {
  it('una carpeta renombrada se vuelve a emparejar por nombre; ninguno o dos, queda «ya no está»', () => {
    let a = r.anotar(r.archivoVacio(), 'https://a.org/x', T0, {
      carpeta: 'beta-vieja',
      nombre: 'Beta',
    }).archivo
    a = r.anotar(a, 'https://a.org/y', T0, { carpeta: 'Zeta', nombre: 'Zeta' }).archivo
    const e = r.emparejar(a, PROYECTOS)
    expect(e.cambio).toBe(true)
    expect(e.archivo.enlaces.find((x) => x.url.endsWith('x'))?.proyectos[0]?.carpeta).toBe('beta-app')
    expect(e.archivo.enlaces.find((x) => x.url.endsWith('y'))?.proyectos[0]?.carpeta).toBe('Zeta')
    const dos = [...PROYECTOS, { carpeta: 'Beta2', nombre: 'Beta' }]
    expect(r.emparejar(a, dos).archivo.enlaces.find((x) => x.url.endsWith('x'))?.proyectos[0]?.carpeta).toBe(
      'beta-vieja',
    )
  })
})

describe('leer con tolerancia', () => {
  it('un enlace roto se salta sin perder los demás; un archivo que no es JSON es roto', () => {
    const a = r.anotar(r.archivoVacio(), 'https://a.org/x', T0).archivo
    const texto = JSON.stringify({ ...a, enlaces: [...a.enlaces, { id: 3, url: null }] })
    const l = r.leerEnlaces(texto)
    expect(l.tipo === 'ok' && l.archivo.enlaces.length).toBe(1)
    expect(l.tipo === 'ok' && l.saltados).toBe(1)
    expect(r.leerEnlaces('{no').tipo).toBe('roto')
    expect(r.leerEnlaces('{"version":1}').tipo).toBe('roto')
  })
  it('juntar dos copias: gana el cambio más nuevo y no vuelve lo que se borró acá', () => {
    let local = r.anotar(r.archivoVacio(), 'https://a.org/x', T0).archivo
    local = r.anotar(local, 'https://a.org/borrado', T0).archivo
    const id = local.enlaces.find((e) => e.url.endsWith('/x'))?.id ?? ''
    const borrado = local.enlaces.find((e) => e.url.endsWith('borrado'))?.id ?? ''
    const disco = r.cambiar(local, id, { nota: 'desde la otra PC' }, T0 + 5000)
    const conOtro = r.anotar(disco, 'https://a.org/otro', T0 + 6000).archivo
    local = r.borrar(local, borrado)
    const j = r.juntar(local, conOtro, new Set([borrado]))
    expect(j.enlaces.map((e) => e.url).sort()).toEqual(['https://a.org/otro', 'https://a.org/x'])
    expect(j.enlaces.find((e) => e.id === id)?.nota).toBe('desde la otra PC')
  })
})

describe('la mudanza del plugin (EN-13)', () => {
  it('las etiquetas viejas quedan en un tipo y temas, y las que son otro dato se vuelven ese dato', () => {
    expect(ordenarEtiquetas(['app-windows', 'personalizar-windows', 'ia-local'])).toMatchObject({
      tipo: 'App',
      temas: ['windows', 'ia', 'local'],
    })
    expect(ordenarEtiquetas(['skill-ia'])).toMatchObject({ tipo: 'Complemento', temas: ['agentes'] })
    expect(ordenarEtiquetas(['idea-iridium', 'archivado'])).toMatchObject({
      iridium: true,
      archivado: true,
      temas: [],
    })
    expect(ordenarEtiquetas(['algo-nuevo']).temas).toEqual(['algo-nuevo'])
    expect(tablaDeEtiquetas(['app-windows', 'idea-iridium'])).toEqual({
      'app-windows': 'App',
      'idea-iridium': 'el proyecto Iridium',
    })
  })
  it('«Alfa · Diseño» se empareja con la grilla; sin emparejar, null', () => {
    expect(proyectoDeDestino('Beta · El tablero', PROYECTOS)).toEqual({
      carpeta: 'beta-app',
      nombre: 'Beta',
      detalle: 'El tablero',
    })
    expect(proyectoDeDestino('beta-app', PROYECTOS)).toMatchObject({ carpeta: 'beta-app' })
    expect(proyectoDeDestino('Proyecto viejo · Mapa', PROYECTOS)).toBeNull()
  })

  const datos = {
    version: 1,
    guardado: {
      enlaces: [
        {
          id: 'a',
          url: 'https://a.org/uno',
          cuando: T0,
          visto: true,
          destino: 'Alfa · Diseño',
          nota: 'mirar',
        },
        {
          id: 'b',
          url: 'https://b.org/dos',
          cuando: T0 + 1,
          visto: false,
          destino: 'Gamma',
          nota: '',
          sugerido: 'Gamma',
        },
        {
          id: 'c',
          url: 'https://c.org/tres',
          cuando: T0 + 2,
          visto: false,
          destino: 'Proyecto viejo · Mapa',
          nota: '',
        },
        { id: 'd', url: 'https://d.org/cuatro', cuando: T0 + 3, visto: false, destino: '', nota: '' },
        { id: 'x', url: 'no es una dirección', cuando: T0, visto: false, destino: '', nota: '' },
      ],
      destinos: ['Alfa · Diseño', 'Gamma'],
    },
  }
  const resumenes = JSON.stringify({
    version: 1,
    enlaces: {
      'https://a.org/uno': { resumen: 'Una pizarra.', etiquetas: ['biblioteca-código', 'diseño-ui'] },
      'https://d.org/cuatro/': { resumen: 'Para Iridium.', etiquetas: ['idea-iridium', 'web'] },
    },
  })

  it('pasa cada enlace con su fecha, su visto, su nota, su resumen, su proyecto y su tipo', () => {
    const m = mudarPlugin(r.archivoVacio(), [{ datos, resumenes }], PROYECTOS, T0 + 100)
    expect(m.llegaron).toBe(4)
    const por = (u: string) => m.archivo.enlaces.find((e) => e.url === u)
    expect(por('https://a.org/uno')).toMatchObject({
      estado: 'visto',
      resumen: 'Una pizarra.',
      tipo: 'Librería',
      temas: ['diseño'],
      nota: 'mirar',
      proyectos: [{ carpeta: 'Alfa', nombre: 'Alfa', detalle: 'Diseño' }],
    })
    expect(por('https://a.org/uno')?.deUsuario).toEqual(expect.arrayContaining(['nota', 'proyectos']))
    // El proyecto que vino de la propuesta de la IA no es del usuario.
    expect(por('https://b.org/dos')?.deUsuario).not.toContain('proyectos')
    expect(por('https://b.org/dos')?.propuesto).toBe('Gamma')
    expect(por('https://c.org/tres')).toMatchObject({ proyectos: [], nota: 'Era: Proyecto viejo · Mapa' })
    expect(por('https://d.org/cuatro')).toMatchObject({
      tipo: 'Herramienta web',
      proyectos: [{ carpeta: 'Iri', nombre: 'Iridium' }],
    })
    expect(m.archivo.mudanza.plugin).toBe('2026-12-20')
    expect(m.archivo.mudanza.cuentas.plugin).toBe(4)
    expect(m.archivo.mudanza.etiquetas['idea-iridium']).toBe('el proyecto Iridium')
    // Dos veces seguidas no duplica.
    const otra = mudarPlugin(m.archivo, [{ datos, resumenes }], PROYECTOS, T0 + 200)
    expect(otra.llegaron).toBe(0)
    expect(otra.archivo.enlaces).toHaveLength(4)
  })

  it('un repetido con uno que ya estaba se junta: proyectos, notas y el estado más avanzado', () => {
    let a = r.anotar(r.archivoVacio(), 'http://www.a.org/uno/', T0 - 5000, {
      carpeta: 'Gamma',
      nombre: 'Gamma',
    }).archivo
    a = r.cambiar(a, a.enlaces[0]?.id ?? '', { nota: 'la mía' }, T0)
    const m = mudarPlugin(a, [{ datos, resumenes }], PROYECTOS, T0 + 100)
    const e = m.archivo.enlaces.filter((x) => claveDe(x.url) === claveDe('https://a.org/uno'))
    expect(e).toHaveLength(1)
    expect(e[0]?.proyectos.map((p) => p.carpeta)).toEqual(['Gamma', 'Alfa'])
    expect(e[0]?.nota).toBe('la mía\n\nmirar')
    expect(e[0]?.estado).toBe('visto')
    expect(e[0]?.anotado).toBe(r.fechaDe(T0 - 5000))
  })
})

describe('el guardado en la carpeta Ideas (app/enlaces.ts)', () => {
  let dir: string
  let cambios: number
  const registro: string[] = []
  const crear = (extra: Partial<ConstructorParameters<typeof Enlaces>[0]> = {}) =>
    new Enlaces({
      carpeta: async () => dir,
      proyectos: async () => PROYECTOS,
      fuentesPlugin: async () => [],
      alCambiar: () => {
        cambios++
      },
      registrar: (t) => registro.push(t),
      espera: 20,
      ...extra,
    })
  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'enlaces-'))
    cambios = 0
    registro.length = 0
  })
  afterEach(() => rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }))

  it('anota, guarda una vez después de dos cambios seguidos y se vuelve a leer igual', async () => {
    const e = crear({ titulo: async () => ({ respondio: true, titulo: 'La página' }) })
    const r1 = await e.anotar('mirá https://a.org/uno.')
    expect(r1.tipo).toBe('nuevo')
    await e.anotar('https://b.org/dos')
    await new Promise((x) => setTimeout(x, 80))
    await e.guardarYa()
    const texto = await readFile(join(dir, 'enlaces.json'), 'utf8')
    const l = r.leerEnlaces(texto)
    expect(l.tipo === 'ok' && l.archivo.enlaces.map((x) => x.url)).toEqual([
      'https://b.org/dos',
      'https://a.org/uno',
    ])
    expect(l.tipo === 'ok' && l.archivo.enlaces[0]?.titulo).toBe('La página')
    const otra = crear()
    expect((await otra.lista()).enlaces).toHaveLength(2)
    expect(cambios).toBeGreaterThan(0)
  })

  it('lo copiado: la primera vez solo recuerda; después anota las direcciones nuevas', async () => {
    const e = crear()
    expect(await e.mirarCopiado('https://ya-estaba.org', true)).toEqual([])
    expect(await e.mirarCopiado('https://ya-estaba.org', false)).toEqual([])
    const rs = await e.mirarCopiado('dos: https://a.org/x y https://b.org/y', false)
    expect(rs.map((x) => x.tipo)).toEqual(['nuevo', 'nuevo'])
    expect((await e.mirarCopiado('otra vez https://a.org/x/', false)).map((x) => x.tipo)).toEqual([
      'ya-estaba',
    ])
    expect(await e.mirarCopiado('un texto sin enlaces', false)).toEqual([])
  })

  it('otro cambia el archivo (otra PC): se vuelve a leer', async () => {
    const e = crear()
    await e.anotar('https://a.org/uno')
    await e.guardarYa()
    const l = r.leerEnlaces(await readFile(join(dir, 'enlaces.json'), 'utf8'))
    if (l.tipo !== 'ok') throw new Error('roto')
    const otro = r.anotar(l.archivo, 'https://desde-otra-pc.org', T0).archivo
    await new Promise((x) => setTimeout(x, 30))
    await writeFile(join(dir, 'enlaces.json'), r.escribirEnlaces(otro))
    const lista = await e.lista()
    expect(lista.enlaces.map((x) => x.url)).toContain('https://desde-otra-pc.org')
  })

  it('un archivo dañado no se pisa: queda aparte, la lista empieza vacía y lo dice', async () => {
    await writeFile(join(dir, 'enlaces.json'), '{esto no es json')
    const e = crear()
    const lista = await e.lista()
    expect(lista.enlaces).toEqual([])
    expect(lista.error).toMatch(/dañado/)
    const roto = await readFile(join(dir, `enlaces.roto-${r.fechaDe(Date.now()).slice(0, 10)}.json`), 'utf8')
    expect(roto).toBe('{esto no es json')
  })

  it('si no se puede guardar, lo dice y lo cambiado sigue en la lista', async () => {
    const e = crear({ carpeta: async () => join(dir, 'no-existe') })
    await e.anotar('https://a.org/uno')
    await e.guardarYa()
    const lista = await e.lista()
    expect(lista.error).toMatch(/No se pudo guardar/)
    expect(lista.enlaces).toHaveLength(1)
  })

  it('si no se pudo guardar, lo vuelve a intentar solo y el aviso se va', async () => {
    const e = crear({ carpeta: async () => join(dir, 'aparece'), reintento: 30 })
    await e.anotar('https://a.org/uno')
    await e.guardarYa()
    expect((await e.lista()).error).toMatch(/No se pudo guardar/)
    await mkdir(join(dir, 'aparece'))
    await expect.poll(async () => (await e.lista()).error, { timeout: 4000 }).toBeNull()
    expect(await readFile(join(dir, 'aparece', 'enlaces.json'), 'utf8')).toContain('https://a.org/uno')
  })

  it('un cambio que llega mientras se escribe el archivo también se guarda', async () => {
    const e = crear({ espera: 100_000 })
    await e.anotar('https://a.org/0')
    for (let n = 1; n <= 8; n++) {
      const guardando = e.guardarYa()
      await e.anotar(`https://a.org/${n}`)
      await guardando
    }
    await e.guardarYa()
    expect(await readFile(join(dir, 'enlaces.json'), 'utf8')).toContain('https://a.org/8')
  })

  it('la mudanza corre una vez, con el aviso hasta que se ve', async () => {
    const datos = {
      guardado: {
        enlaces: [{ url: 'https://a.org/uno', cuando: T0, visto: false, destino: 'Alfa', nota: '' }],
      },
    }
    let veces = 0
    const e = crear({
      fuentesPlugin: async () => {
        veces++
        return [{ datos, resumenes: null }]
      },
    })
    const l = await e.lista()
    expect(l.mudanza).toMatchObject({ plugin: 1, ideas: 0 })
    await e.avisoVisto()
    expect((await e.lista()).mudanza).toBeNull()
    await e.guardarYa()
    const otra = crear({
      fuentesPlugin: async () => {
        veces++
        return [{ datos, resumenes: null }]
      },
    })
    expect((await otra.lista()).enlaces).toHaveLength(1)
    expect(veces).toBe(1)
  })

  it('lee lo del plugin donde lo guarda Iridium, sin tocarlo', async () => {
    const proyecto = join(dir, 'Alfa')
    await mkdir(join(proyecto, '.iridium', 'plugins', 'enlaces'), { recursive: true })
    await writeFile(join(proyecto, '.iridium', 'plugins', 'enlaces', 'plugin.json'), '{}')
    await writeFile(join(proyecto, '.iridium', 'plugins', 'enlaces', 'resumenes.json'), '{"enlaces":{}}')
    const datos = join(dir, 'datos')
    await mkdir(join(datos, huellaDeProyecto(proyecto)), { recursive: true })
    await writeFile(join(datos, huellaDeProyecto(proyecto), 'enlaces.json'), '{"guardado":{"enlaces":[]}}')
    const f = await fuentesDelPlugin([proyecto, join(dir, 'Beta')], datos)
    expect(f).toEqual([{ datos: { guardado: { enlaces: [] } }, resumenes: '{"enlaces":{}}' }])
  })
})

describe('los títulos que faltan (T-313)', () => {
  let dir: string
  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'enlaces-titulos-'))
  })
  afterEach(() => rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }))

  const sembrar = async (urls: string[], mas: Partial<ReturnType<typeof r.enlaceNuevo>>[] = []) => {
    const a = r.archivoVacio()
    a.mudanza.plugin = '2026-12-01'
    a.enlaces = urls.map((u, i) => ({ ...r.enlaceNuevo(u, T0), id: `e${i}`, ...mas[i] }))
    await writeFile(join(dir, 'enlaces.json'), r.escribirEnlaces(a))
  }
  const enDisco = async () => {
    const l = r.leerEnlaces(await readFile(join(dir, 'enlaces.json'), 'utf8'))
    if (l.tipo !== 'ok') throw new Error('roto')
    return l.archivo.enlaces
  }
  const crear = (titulo: (url: string) => Promise<TituloDeSitio>, extra = {}) =>
    new Enlaces({
      carpeta: async () => dir,
      proyectos: async () => PROYECTOS,
      fuentesPlugin: async () => [],
      alCambiar: () => {},
      registrar: () => {},
      espera: 5,
      tanda: 10,
      // Leer el archivo mientras se escribe puede frenar un guardado en Windows: se repite enseguida.
      reintento: 20,
      titulo,
      hayInternet: async () => true,
      ...extra,
    })
  const da = (titulo: string | null): TituloDeSitio => ({ respondio: true, titulo })
  const mudo: TituloDeSitio = { respondio: false, titulo: null }
  const espera = (ms: number) => new Promise((x) => setTimeout(x, ms))

  it('de a tres y a un mismo sitio de a uno; el que falla o no da título no se repite al reabrir', async () => {
    await sembrar([
      ...Array.from({ length: 12 }, (_, i) => `https://s${i}.org/x`),
      ...Array.from({ length: 4 }, (_, i) => `https://www.igual.org/${i}`),
      'https://sin-titulo.org',
      'https://no-contesta.org',
    ])
    const pedidas: string[] = []
    const ahora = new Map<string, number>()
    let juntas = 0
    const pedir = async (url: string) => {
      pedidas.push(url)
      const sitio = new URL(url).hostname
      ahora.set(sitio, (ahora.get(sitio) ?? 0) + 1)
      expect(ahora.get(sitio)).toBe(1)
      juntas = Math.max(
        juntas,
        [...ahora.values()].reduce((x, y) => x + y, 0),
      )
      await espera(3)
      ahora.set(sitio, 0)
      if (url.includes('no-contesta')) return mudo
      return da(url.includes('sin-titulo') ? null : `T ${url}`)
    }
    const e = crear(pedir)
    // Abrir la sección dos veces seguidas no pide dos veces.
    await Promise.all([e.lista(), e.lista()])
    await expect
      .poll(async () => (await enDisco()).every((x) => x.tituloPedido), { timeout: 10_000 })
      .toBe(true)
    expect(juntas).toBe(3)
    // Al que no contestó, con internet, se le prueba una vez más y nunca más.
    expect(new Set(pedidas).size).toBe(18)
    expect(pedidas).toHaveLength(19)
    expect((await enDisco()).filter((x) => !x.titulo).map((x) => x.url)).toEqual([
      'https://sin-titulo.org',
      'https://no-contesta.org',
    ])
    expect((await enDisco())[0]?.cambio).toBe(r.fechaDe(T0))
    await crear(pedir).lista()
    await espera(40)
    expect(pedidas).toHaveLength(19)
  })

  it('sin internet no cuenta como pedido: frena, y al volver se completan', async () => {
    await sembrar(Array.from({ length: 10 }, (_, i) => `https://s${i}.org/`))
    let hay = false
    let pedidas = 0
    const e = crear(
      async () => {
        pedidas++
        return hay ? da('Llegó') : mudo
      },
      { hayInternet: async () => hay },
    )
    await e.lista()
    await espera(30)
    expect(pedidas).toBe(3)
    expect((await enDisco()).some((x) => x.tituloPedido)).toBe(false)
    hay = true
    await e.lista()
    await expect
      .poll(async () => (await enDisco()).every((x) => x.titulo === 'Llegó'), { timeout: 10_000 })
      .toBe(true)
    expect(pedidas).toBe(13)
  })

  it('la red colgada: si vuelve mientras se esperaba se prueba otra vez, y lo de antes no frena al reabrir', async () => {
    await sembrar(Array.from({ length: 8 }, (_, i) => `https://s${i}.org/`))
    let hay = false
    const colgados: (() => void)[] = []
    const pedir = () =>
      hay ? Promise.resolve(da('Llegó')) : new Promise<TituloDeSitio>((x) => colgados.push(() => x(mudo)))
    const todos = () =>
      expect
        .poll(async () => (await enDisco()).every((x) => x.titulo === 'Llegó'), { timeout: 10_000 })
        .toBe(true)
    const e = crear(pedir, { hayInternet: async () => hay })
    await e.lista()
    expect(colgados).toHaveLength(3)
    hay = true
    for (const x of colgados) x()
    await todos()

    // Lo mismo, pero lo que se pidió antes de volver a entrar termina diciendo que no había internet.
    await sembrar(Array.from({ length: 8 }, (_, i) => `https://s${i}.org/`))
    hay = false
    colgados.length = 0
    const otra = crear(pedir, { hayInternet: async () => false })
    await otra.lista()
    hay = true
    await otra.lista()
    for (const x of colgados) x()
    await todos()
  })

  it('el del usuario no se toca ni se pide, tampoco si lo dejó vacío', async () => {
    await sembrar(
      ['https://a.org', 'https://b.org', 'https://c.org'],
      [{ titulo: 'El mío', deUsuario: ['titulo'] }, { deUsuario: ['titulo'] }],
    )
    const pedidas: string[] = []
    const e = crear(async (u) => {
      pedidas.push(u)
      return da('Del sitio')
    })
    await e.lista()
    await expect
      .poll(async () => (await enDisco()).map((x) => x.titulo))
      .toEqual(['El mío', null, 'Del sitio'])
    expect(pedidas).toEqual(['https://c.org'])
  })

  it('si se cierra a la mitad, guarda lo que llegó y sigue con los que faltaban', async () => {
    await sembrar(Array.from({ length: 6 }, (_, i) => `https://s${i}.org/`))
    let n = 0
    const e = crear((u) => (n++ < 2 ? Promise.resolve(da(u)) : new Promise(() => {})), { tanda: 60_000 })
    await e.lista()
    await espera(20)
    await e.guardarYa()
    expect((await enDisco()).filter((x) => x.titulo)).toHaveLength(2)
    const despues: string[] = []
    await crear(async (u) => {
      despues.push(u)
      return da(u)
    }).lista()
    await expect.poll(async () => (await enDisco()).every((x) => x.titulo), { timeout: 10_000 }).toBe(true)
    expect(despues.sort()).toEqual([2, 3, 4, 5].map((i) => `https://s${i}.org/`))
  })

  it('al juntar con lo de otra PC no se pierde el título ni que ya se pidió', () => {
    const base = { ...r.archivoVacio(), enlaces: [{ ...r.enlaceNuevo('https://a.org', T0), id: 'a' }] }
    const conTitulo = r.anotarTituloPedido(base, 'a', 'La A', T0)
    const otra = r.cambiar(base, 'a', { nota: 'de la otra' }, T0 + 60_000)
    for (const j of [r.juntar(conTitulo, otra, new Set()), r.juntar(otra, conTitulo, new Set())])
      expect(j.enlaces[0]).toMatchObject({ titulo: 'La A', nota: 'de la otra', tituloPedido: r.fechaDe(T0) })
  })

  it('distingue que el sitio contestó mal de que no contestó nadie', async () => {
    const error = (pedir: () => Promise<Response>) =>
      traerPagina('https://a.org/', pedir).then(
        () => null,
        (e) => nadieContesto(e),
      )
    expect(await error(async () => new Response('', { status: 500 }))).toBe(false)
    expect(await error(async () => Promise.reject(new TypeError('fetch failed')))).toBe(true)
    expect(await error(async () => Promise.reject(new DOMException('tardó', 'TimeoutError')))).toBe(true)
    expect(await hayInternet('https://a.org/', async () => new Response(null, { status: 503 }))).toBe(true)
    expect(await hayInternet('https://a.org/', async () => Promise.reject(new TypeError('x')))).toBe(false)
  })
})

describe('los enlaces para la IA (EN-I2)', () => {
  const ALFA = { tipo: 'proyecto', carpeta: 'Alfa' } as const
  const INICIO = { tipo: 'inicio' } as const
  let dir: string
  let e: Enlaces
  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'enlaces-ia-'))
    e = new Enlaces({
      carpeta: async () => dir,
      proyectos: async () => PROYECTOS,
      fuentesPlugin: async () => [],
      alCambiar: () => {},
      registrar: () => {},
      espera: 5,
    })
    // Uno de Alfa y Gamma, uno solo de Gamma y uno sin proyecto.
    await e.anotar('https://a.org/compartido', { carpeta: 'Alfa', nombre: 'Alfa', detalle: 'La portada' })
    await e.anotar('https://a.org/compartido', { carpeta: 'Gamma', nombre: 'Gamma' })
    await e.anotar('https://a.org/de-gamma', { carpeta: 'Gamma', nombre: 'Gamma' })
    await e.anotar('https://a.org/suelto')
  })
  afterEach(async () => {
    await e.guardarYa()
    await rm(dir, { recursive: true, force: true })
  })
  const uno = async (url: string) => {
    const x = (await e.lista()).enlaces.find((y) => y.url === url)
    if (!x) throw new Error(url)
    return x
  }

  it('un proyecto ve los suyos y después los generales (Q-544), sin los de otros ni sus nombres de los otros; el inicio, todos', async () => {
    const t = (await e.paraIa('enlaces_buscar', {}, ALFA)).texto
    expect(t).toContain('2 enlaces')
    expect(t.indexOf('a.org/compartido')).toBeLessThan(t.indexOf('a.org/suelto'))
    expect(t).toContain('General: para todos los proyectos')
    expect(t).toContain('a.org/compartido')
    expect(t).toContain('Para: La portada')
    expect(t).not.toMatch(/Gamma|de-gamma/)
    const todos = (await e.paraIa('enlaces_buscar', {}, INICIO)).texto
    expect(todos).toContain('3 enlaces')
    expect(todos).toContain('Proyectos: Alfa · La portada, Gamma')
    // Uno ajeno contesta igual que uno que no existe.
    const ajeno = await e.paraIa('enlace_marcar', { url: 'https://a.org/de-gamma', estado: 'en-uso' }, ALFA)
    const nada = await e.paraIa('enlace_marcar', { url: 'https://nada.org', estado: 'en-uso' }, ALFA)
    expect(ajeno).toEqual(nada)
    expect(ajeno.ok).toBe(false)
    expect((await e.paraIa('enlaces_buscar', { sinResumen: true }, ALFA)).ok).toBe(false)
  })

  it('Resumir: escribe la ficha, reusa las etiquetas y el pedido de los que faltan baja', async () => {
    const falta = (await e.paraIa('enlaces_buscar', { sinResumen: true }, INICIO)).texto
    expect(falta).toContain('3 enlaces')
    expect(falta).toContain('Proyectos: Alfa, Beta, Gamma, Iridium.')
    const r = await e.paraIa(
      'enlace_ficha',
      {
        url: 'http://www.a.org/suelto/',
        resumen: 'Algo útil.',
        tipo: 'libreria',
        temas: ['Dibujo'],
        proyecto: 'beta',
      },
      INICIO,
    )
    expect(r.texto).toContain('Quedan 2 sin resumen')
    expect(await uno('https://a.org/suelto')).toMatchObject({
      resumen: 'Algo útil.',
      tipo: 'Librería',
      temas: ['Dibujo'],
      proyectos: [{ carpeta: 'beta-app', nombre: 'Beta' }],
      propuesto: 'Beta',
      deUsuario: [],
    })
    await e.paraIa('enlace_ficha', { url: 'https://a.org/de-gamma', noLeido: 'pide cuenta' }, INICIO)
    expect((await uno('https://a.org/de-gamma')).noLeido).toBe('pide cuenta')
    expect((await e.paraIa('enlaces_buscar', { sinResumen: true }, INICIO)).texto).toContain('1 enlace')
  })

  it('no pisa lo del usuario; un proyecto que sacó no vuelve y otro distinto sí', async () => {
    const url = 'https://a.org/suelto'
    const { id } = await uno(url)
    await e.cambiar(id, { tipo: 'Guía', nota: 'mía' })
    await e.paraIa('enlace_ficha', { url, tipo: 'App', proyecto: 'Alfa' }, INICIO)
    expect(await uno(url)).toMatchObject({ tipo: 'Guía', nota: 'mía', proyectos: [{ carpeta: 'Alfa' }] })
    await e.cambiar(id, { proyectos: [] })
    const r = await e.paraIa('enlace_ficha', { url, proyecto: 'Alfa' }, INICIO)
    expect(r).toMatchObject({ ok: false })
    expect(r.texto).toContain('el usuario ya lo sacó')
    await e.paraIa('enlace_ficha', { url, proyecto: 'Gamma' }, INICIO)
    expect((await uno(url)).proyectos).toEqual([{ carpeta: 'Gamma', nombre: 'Gamma' }])
    expect((await e.paraIa('enlace_ficha', { url, proyecto: 'Zeta' }, INICIO)).ok).toBe(false)
    // El primero que sacó tampoco vuelve después de proponer otro.
    await e.cambiar(id, { proyectos: [] })
    expect((await e.paraIa('enlace_ficha', { url, proyecto: 'Alfa' }, INICIO)).ok).toBe(false)
    expect((await e.paraIa('enlace_ficha', { url, proyecto: 'Gamma' }, INICIO)).ok).toBe(false)
    expect((await uno(url)).proyectos).toEqual([])
  })

  it('marca en uso y absorbido con a dónde fue; no descarta ni saca del historial', async () => {
    const url = 'https://a.org/compartido'
    await e.paraIa('enlace_marcar', { url, estado: 'en-uso', fue: 'T-12' }, ALFA)
    expect(await uno(url)).toMatchObject({
      estado: 'en-uso',
      historia: [{ estado: 'en-uso', porque: 'T-12' }],
    })
    expect((await e.paraIa('enlace_marcar', { url, estado: 'descartado' }, ALFA)).ok).toBe(false)
    await e.paraIa('enlace_marcar', { url, estado: 'absorbido', fue: 'D-40' }, ALFA)
    expect(await uno(url)).toMatchObject({ estado: 'absorbido', fue: 'D-40' })
    const r = await e.paraIa('enlace_marcar', { url, estado: 'visto' }, ALFA)
    expect(r.ok).toBe(false)
    expect(r.texto).toContain('Absorbido en D-40')
    expect((await e.paraIa('enlaces_buscar', {}, ALFA)).texto).not.toContain('a.org/compartido')
    expect((await e.paraIa('enlaces_buscar', { historial: true }, ALFA)).texto).toContain('Absorbido en D-40')
  })

  it('uno que ya estaba en uso anota dónde se usa', async () => {
    const url = 'https://a.org/compartido'
    await e.paraIa('enlace_marcar', { url, estado: 'en-uso' }, ALFA)
    await e.paraIa('enlace_marcar', { url, estado: 'en-uso', fue: 'T-12' }, ALFA)
    expect((await uno(url)).historia).toMatchObject([{ estado: 'en-uso', porque: 'T-12' }])
  })

  it('sacar de En uso a mano quita su fecha', async () => {
    const { id } = await uno('https://a.org/suelto')
    await e.estado(id, 'en-uso')
    await e.estado(id, 'visto')
    expect((await uno('https://a.org/suelto')).historia).toEqual([])
  })

  it('los pasos se dicen en palabras', () => {
    expect(pasoDeEnlaces('enlaces_buscar', {})).toEqual({ accion: 'Miró los enlaces', objeto: null })
    expect(pasoDeEnlaces('enlace_ficha', { url: 'https://www.a.org/x', resumen: 'r' })).toEqual({
      accion: 'Resumió',
      objeto: 'a.org/x',
    })
    expect(pasoDeEnlaces('enlace_marcar', { url: 'https://a.org/x', estado: 'en-uso' })).toEqual({
      accion: 'Pasó a en uso',
      objeto: 'a.org/x',
    })
    // Sin dirección no hizo nada: no se lee como hecho.
    expect(pasoDeEnlaces('enlace_marcar', { estado: 'en-uso' })?.accion).toBe('Intentó marcar')
    expect(pasoDeEnlaces('enlace_ficha', {})?.accion).toBe('Intentó resumir')
    expect(pasoDeEnlaces('revisar_formatos', {})).toBeNull()
  })
})

describe('Ideas y Enlaces (EN-I3)', () => {
  const HOY = new Date(T0)
  const TRABAJO = `# Trabajo

## T-1 — tldraw/tldraw
Estado: nueva · Idea: enlace · Fecha: 2026-11-16 · Enlace: https://github.com/tldraw/tldraw
Evaluada el 2026-11-26: leerlo es chico.
Recomendación: aprobar — sirve
una pizarra para copiar ideas

## T-2 — Un modo foco
Estado: nueva · Idea: usuario · Fecha: 2026-11-14

## T-3 — La guía de foco
Estado: hecho · Idea: enlace · Fecha: 2026-11-10 · Enlace: https://ejemplo.org/foco

## T-4 — cara
Estado: descartado · Idea: enlace · Fecha: 2026-11-09 · Enlace: https://ejemplo.org/cara
Pide cuenta.

## T-5 — otra
Estado: descartado · Idea: enlace · Fecha: 2026-11-08 · Enlace: https://ejemplo.org/otra
Rechazada por el usuario.

## T-6 — repo
Estado: pendiente · Idea: enlace · Fecha: 2026-11-07 · Enlace: https://ejemplo.org/repo
`
  let dir: string
  let ideas: string
  let alfa: string
  let registro: string[]
  const crear = (extra: Partial<ConstructorParameters<typeof Enlaces>[0]> = {}) =>
    new Enlaces({
      carpeta: async () => ideas,
      proyectos: async () => PROYECTOS,
      fuentesPlugin: async () => [],
      fuentesIdeas: async (solo) =>
        (
          await Promise.all([
            solo == null ? enlacesDeAntes(lugarDeSueltas(ideas), null) : null,
            solo === undefined || solo === 'Alfa'
              ? enlacesDeAntes(lugarDeProyecto(alfa), { carpeta: 'Alfa', nombre: 'Alfa' })
              : null,
          ])
        ).filter((f) => f !== null),
      cerrarIdeas: (f, codigos) =>
        cerrarMudados(f.proyecto ? lugarDeProyecto(alfa) : lugarDeSueltas(ideas), codigos, HOY),
      alCambiar: () => {},
      registrar: (t) => registro.push(t),
      ahora: () => T0,
      espera: 5,
      ...extra,
    })
  const trabajo = () => readFile(join(alfa, 'docs', 'trabajo.md'), 'utf8')
  const de = (l: EnlacesDeIdeas, url: string) => l.lista.find((x) => x.url === url)
  beforeEach(async () => {
    registro = []
    dir = await mkdtemp(join(tmpdir(), 'enlaces-ideas-'))
    ideas = join(dir, 'Ideas')
    alfa = join(dir, 'Alfa')
    await mkdir(ideas)
    await mkdir(join(alfa, 'docs', 'ideas'), { recursive: true })
    await writeFile(join(alfa, 'docs', 'README.md'), '# Docs\n\n**Framework:** 2026-11-01\n')
    await writeFile(join(alfa, 'docs', 'trabajo.md'), TRABAJO)
    await writeFile(
      join(alfa, 'docs', 'ideas', 'T-1.md'),
      '> [tldraw: una pizarra](https://github.com/tldraw/tldraw)\n> Dibujar.\n',
    )
    await writeFile(
      join(ideas, 'sueltas.md'),
      '# Ideas sueltas\n\n## T-1 — suelto\nEstado: nueva · Idea: enlace · Fecha: 2026-11-05 · Enlace: https://ejemplo.org/suelto\n',
    )
  })
  afterEach(() => rm(dir, { recursive: true, force: true }))

  it('los Idea: enlace pasan con su estado, su título, su nota, su motivo y su proyecto', async () => {
    const e = crear()
    const l = await e.deIdeas('Alfa')
    expect(l.lista).toHaveLength(5)
    expect(de(l, 'https://github.com/tldraw/tldraw')).toMatchObject({
      estado: 'por-ver',
      titulo: 'tldraw: una pizarra',
      nota: 'una pizarra para copiar ideas',
      anotado: '2026-11-16T00:00:00',
      proyectos: [{ carpeta: 'Alfa', nombre: 'Alfa' }],
    })
    expect(de(l, 'https://ejemplo.org/foco')).toMatchObject({ estado: 'visto', titulo: 'La guía de foco' })
    expect(de(l, 'https://ejemplo.org/cara')).toMatchObject({
      estado: 'descartado',
      porque: 'Pide cuenta.',
      nota: '',
    })
    expect(de(l, 'https://ejemplo.org/otra')).toMatchObject({ estado: 'descartado', porque: null })
    expect(de(l, 'https://ejemplo.org/repo')?.estado).toBe('por-ver')
    // Los sueltos, sin proyecto; el aviso los cuenta.
    expect((await e.deIdeas(null)).lista.map((x) => x.url)).toEqual(['https://ejemplo.org/suelto'])
    expect((await e.lista()).mudanza).toMatchObject({ plugin: 0, ideas: 6 })
  })

  it('en trabajo.md los abiertos quedan hecho con «pasó a Enlaces» y lo demás no cambia', async () => {
    await crear().deIdeas('Alfa')
    expect(await trabajo()).toBe(
      TRABAJO.replace('Estado: nueva · Idea: enlace', 'Estado: hecho · Idea: enlace')
        .replace('copiar ideas\n', 'copiar ideas\nHecho el 2026-12-20: pasó a Enlaces.\n')
        .replace('Estado: pendiente · Idea: enlace', 'Estado: hecho · Idea: enlace')
        .replace('ejemplo.org/repo\n', 'ejemplo.org/repo\nHecho el 2026-12-20: pasó a Enlaces.\n'),
    )
    expect(await readFile(join(ideas, 'sueltas.md'), 'utf8')).toContain('Estado: hecho · Idea: enlace')
  })

  it('otra vez no duplica, no trae uno borrado, y el aviso visto no vuelve', async () => {
    const e = crear()
    const { lista } = await e.deIdeas('Alfa')
    await e.avisoVisto()
    await e.borrar(lista.find((x) => x.url.endsWith('/foco'))?.id ?? '')
    await e.guardarYa()
    const otra = crear()
    expect((await otra.deIdeas('Alfa')).lista).toHaveLength(4)
    expect((await otra.lista()).mudanza).toBeNull()
  })

  it('si no se pudo guardar Enlaces, trabajo.md no se toca', async () => {
    const e = crear({ carpeta: async () => join(dir, 'no-existe') })
    await e.deIdeas('Alfa')
    expect(await trabajo()).toBe(TRABAJO)
  })

  it('si no se pudieron cerrar, se cierran la próxima vez sin repetirlos', async () => {
    const falla = async () => {
      throw new Error('ocupado')
    }
    const e = crear({ cerrarIdeas: falla })
    await e.deIdeas('Alfa')
    await e.guardarYa()
    expect(await trabajo()).toBe(TRABAJO)
    expect(registro.join()).toContain('ocupado')
    expect((await crear().deIdeas('Alfa')).lista).toHaveLength(5)
    expect(await trabajo()).not.toContain('Estado: nueva · Idea: enlace')
  })

  it('uno que ya estaba en Enlaces se junta: suma el proyecto y la nota', async () => {
    const e = crear({ fuentesIdeas: async () => [] })
    await e.anotar('https://www.github.com/tldraw/tldraw/', { carpeta: 'Gamma', nombre: 'Gamma' })
    await e.guardarYa()
    const l = await crear().deIdeas('Alfa')
    const uno = l.lista.filter((x) => x.url.includes('tldraw'))
    expect(uno).toHaveLength(1)
    expect(uno[0]?.proyectos.map((p) => p.carpeta)).toEqual(['Gamma', 'Alfa'])
    expect(uno[0]?.nota).toBe('una pizarra para copiar ideas')
  })

  it('pegar en Ideas: nuevo con su nota; repetido suma el proyecto; visto vuelve a por ver; del historial avisa', async () => {
    const e = crear({ fuentesIdeas: async () => [] })
    const url = 'https://a.org/uno'
    const nuevo = await e.anotarDeIdeas(url, 'mirar', 'Alfa')
    expect(nuevo).toMatchObject({
      tipo: 'enlace',
      resultado: { tipo: 'nuevo', enlace: { nota: 'mirar', proyectos: [{ carpeta: 'Alfa' }] } },
    })
    if (nuevo.tipo !== 'enlace') return
    const { id } = nuevo.resultado.enlace
    await e.estado(id, 'visto')
    expect(await e.anotarDeIdeas(`${url}/`, 'y más', 'Gamma')).toMatchObject({
      resultado: {
        tipo: 'ya-estaba',
        enlace: {
          estado: 'por-ver',
          nota: 'mirar\n\ny más',
          proyectos: [{ carpeta: 'Alfa' }, { carpeta: 'Gamma' }],
        },
      },
    })
    // Uno en uso no se saca de En uso; uno del historial no vuelve solo.
    await e.estado(id, 'en-uso')
    expect(await e.anotarDeIdeas(url, '', 'Alfa')).toMatchObject({
      resultado: { enlace: { estado: 'en-uso' } },
    })
    await e.estado(id, 'descartado', 'pide cuenta')
    expect(await e.anotarDeIdeas(url, '', 'Alfa')).toMatchObject({
      resultado: { tipo: 'historial', enlace: { estado: 'descartado' } },
    })
    // Lo que no entra en la nota no se corta: se dice.
    expect((await e.anotarDeIdeas(url, 'x'.repeat(4000), 'Alfa')).tipo).toBe('error')
    // En el inicio, sin proyecto.
    await e.anotarDeIdeas('https://a.org/dos', '', null)
    expect((await e.deIdeas(null)).lista.map((x) => x.url)).toEqual(['https://a.org/dos'])
    await e.guardarYa()
  })

  it('el detalle de la fila, y cómo la ve el celular', async () => {
    const e = r.enlaceNuevo('https://a.org/uno', T0)
    expect(detalleParaRevisar(e)).toBe('a.org · sin resumen todavía')
    expect(detalleParaRevisar({ ...e, nota: 'mirar\nesto' })).toBe('a.org · mirar esto')
    expect(detalleParaRevisar({ ...e, nota: 'x', tipo: 'Guía', resumen: 'Cómo se hace.' })).toBe(
      'Guía · Cómo se hace.',
    )
    const visto = { ...e, id: 'v', estado: 'visto' as const }
    const c = ideasCelular({
      tipo: 'ok',
      ideas: [],
      enlaces: { carpeta: 'Alfa', lista: [e, visto], error: null },
    })
    expect(c.ideas).toMatchObject([{ codigo: e.id, de: 'enlace', sitio: 'a.org', titulo: 'a.org/uno' }])
  })
})

describe('renombrar y juntar etiquetas (EN-15) y los por ver de cada proyecto (EN-16)', () => {
  const con = (temas: string[], tipo: string | null = null, cambio = '2026-12-01T10:00:00') => ({
    ...r.enlaceNuevo(`https://x.org/${Math.random()}`, T0),
    temas,
    tipo,
    cambio,
  })
  const archivo = (enlaces: ReturnType<typeof con>[], temas = ['diseño', 'ui', '3d']) => ({
    ...r.archivoVacio(),
    vocabulario: { tipos: ['App', 'Guía'], temas },
    enlaces,
  })

  it('el nombre escrito: igual o vacío no cambia; el de otra, sin tildes ni mayúsculas, junta', () => {
    const hay = ['diseño', 'ui']
    expect(destinoDeEtiqueta('  ', 'tema', 'ui', hay)).toBeNull()
    expect(destinoDeEtiqueta('ui ', 'tema', 'ui', hay)).toBeNull()
    expect(destinoDeEtiqueta('UI', 'tema', 'ui', hay)).toBeNull()
    expect(destinoDeEtiqueta('DISENO', 'tema', 'ui', hay)).toEqual({ nombre: 'diseño', junta: true })
    expect(destinoDeEtiqueta('Interfaz', 'tema', 'ui', hay)).toEqual({ nombre: 'interfaz', junta: false })
    expect(destinoDeEtiqueta('Programa', 'tipo', 'App', ['App'])).toEqual({
      nombre: 'Programa',
      junta: false,
    })
  })

  it('juntar cambia todos, también el historial, sin repetir la etiqueta ni marcarla del usuario', () => {
    const a = archivo([con(['ui', 'diseño']), { ...con(['ui']), estado: 'descartado' }, con(['3d'])])
    const x = r.renombrarEtiqueta(a, 'tema', 'ui', 'diseno', T0)
    expect(x).toMatchObject({ nombre: 'diseño', junta: true, enlaces: 2 })
    expect(x?.archivo.enlaces.map((e) => e.temas)).toEqual([['diseño'], ['diseño'], ['3d']])
    expect(x?.archivo.vocabulario.temas).toEqual(['diseño', '3d'])
    expect(x?.archivo.enlaces[0]?.deUsuario).toEqual([])
    // Solo los que cambiaron avanzan su fecha.
    expect(x?.archivo.enlaces[2]?.cambio).toBe('2026-12-01T10:00:00')
    expect(r.renombrarEtiqueta(a, 'tema', 'no está', 'algo', T0)).toBeNull()
  })

  it('la IA no trae de vuelta una que se renombró; el usuario sí; y se guarda en el archivo', () => {
    const e = con(['ui'], 'App')
    let a = r.renombrarEtiqueta(archivo([e]), 'tema', 'ui', 'interfaz', T0)?.archivo ?? archivo([])
    a = r.renombrarEtiqueta(a, 'tema', 'interfaz', 'diseño', T0)?.archivo ?? a
    a = r.renombrarEtiqueta(a, 'tipo', 'App', 'Programa', T0)?.archivo ?? a
    const l = r.leerEnlaces(r.escribirEnlaces(a))
    if (l.tipo !== 'ok') throw new Error('no se leyó')
    const f = r.aplicarFicha(
      l.archivo,
      e.id,
      { temas: ['UI', 'interfaz', '3D'], tipo: 'app' },
      [],
      T0,
    ).archivo
    expect(f.enlaces[0]).toMatchObject({ temas: ['diseño', '3d'], tipo: 'Programa' })
    const suya = r.cambiar(f, e.id, { temas: ['ui'] }, T0)
    expect(suya.vocabulario.temas).toContain('ui')
    const otra = con([])
    const ia = r.aplicarFicha(
      { ...suya, enlaces: [...suya.enlaces, otra] },
      otra.id,
      { temas: ['ui'] },
      [],
      T0,
    )
    expect(ia.archivo.enlaces[1]?.temas).toEqual(['ui'])
  })

  it('renombrar y volver al nombre de antes, o solo ponerle la tilde, no deja vueltas', () => {
    const e = con(['diseno'])
    let a = r.renombrarEtiqueta(archivo([e], ['diseno']), 'tema', 'diseno', 'diseño', T0)?.archivo
    expect(a?.enlaces[0]?.temas).toEqual(['diseño'])
    a = a && r.renombrarEtiqueta(a, 'tema', 'diseño', 'ui', T0)?.archivo
    a = a && r.renombrarEtiqueta(a, 'tema', 'ui', 'diseño', T0)?.archivo
    expect(a?.vocabulario.temas).toEqual(['diseño'])
    expect(a?.vocabulario.antes?.tema).toEqual({ ui: 'diseño' })
  })

  it('al juntar con lo de otra PC, la de antes no vuelve', () => {
    const e = con(['ui'])
    const disco = archivo([{ ...e, nota: 'de la otra', cambio: '2027-01-01T10:00:00' }, con(['ui'])])
    const local = r.renombrarEtiqueta(archivo([e]), 'tema', 'ui', 'diseño', T0)?.archivo ?? disco
    for (const j of [r.juntar(local, disco, new Set()), r.juntar(disco, local, new Set())])
      expect(j.enlaces.length).toBe(2)
    const j = r.juntar(local, disco, new Set())
    expect(j.vocabulario.temas).toEqual(['diseño', '3d'])
    expect(j.enlaces.flatMap((x) => x.temas)).toEqual(['diseño', 'diseño'])
  })

  it('cuenta los por ver de cada proyecto sin mudar ni escribir nada', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'enlaces-'))
    try {
      let mudanzas = 0
      const nuevo = (carpeta: () => string | null) =>
        new Enlaces({
          carpeta: async () => carpeta(),
          proyectos: async () => PROYECTOS,
          fuentesPlugin: async () => {
            mudanzas++
            return []
          },
          alCambiar: () => {},
          registrar: () => {},
          espera: 5,
        })
      const de = (carpeta: string, nombre = carpeta) => [{ carpeta, nombre }]
      const a = archivo([
        { ...con([]), proyectos: de('Alfa') },
        { ...con([]), proyectos: [...de('Alfa'), ...de('Gamma')] },
        { ...con([]), proyectos: de('Alfa'), estado: 'visto' as const },
        { ...con([]), proyectos: de('carpeta-vieja', 'Beta') },
        { ...con([]), proyectos: de('Se fue') },
        con([]),
      ])
      const texto = r.escribirEnlaces(a)
      await writeFile(join(dir, 'enlaces.json'), texto)
      // La carpeta todavía no estaba al arrancar: la próxima vez la encuentra.
      let esta: string | null = null
      const e = nuevo(() => esta)
      expect(await e.porVer()).toEqual([])
      esta = dir
      expect(await e.porVer()).toEqual([
        { carpeta: 'Alfa', n: 2 },
        { carpeta: 'beta-app', n: 1 },
        { carpeta: 'Gamma', n: 1 },
      ])
      await new Promise((x) => setTimeout(x, 40))
      expect(mudanzas).toBe(0)
      expect(await readFile(join(dir, 'enlaces.json'), 'utf8')).toBe(texto)
      expect((await e.lista()).error).toBeNull()
      expect(mudanzas).toBe(1)
      await e.guardarYa()
    } finally {
      await rm(dir, { recursive: true, force: true })
    }
  })
})
