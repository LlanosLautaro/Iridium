// TP-I1 (frente Tipos de proyecto, D-221; `modulos/tipos/diseno-tecnico.md` › Pruebas): el tipo en la ficha, Nuevo
// proyecto, la tarjeta, el aviso al cambiarlo, el hito 9 con su nombre y la regla del control.
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  avisoAlCambiarTipo,
  leerTipo,
  nombreDelHito,
  pedidoAlCambiarTipo,
  tipoDesconocido,
} from '../src/compartido/tipos-proyecto'
import { controlarProyecto } from '../src/main/app/control'
import { crearProyecto } from '../src/main/app/creacion'
import { cambiarEstadoProyecto, cambiarTipoProyecto } from '../src/main/app/edicion'
import { reglaFicha } from '../src/main/core/control/ficha'
import type { ArchivosControl } from '../src/main/core/control/tipos'
import { cambiarEstado, cambiarTipo, serializarMetadatos } from '../src/main/core/edicion'
import { armarTarjeta } from '../src/main/core/grilla'
import { leerMetadatos } from '../src/main/core/metadatos'

const ficha = (extra: Record<string, unknown> = {}) =>
  leerMetadatos(
    JSON.stringify({
      version: 1,
      descripcion: 'd',
      estado: 'en-uso',
      etiquetas: [],
      icono: null,
      archivado: false,
      reemplazadoPor: null,
      ...extra,
    }),
  )
const sinPreguntas = { sinResponder: 0, frenan: 0, respondidas: 0 }
const guia = (hito: number, nombreHito: string) => ({
  hito,
  nombreHito,
  estadoHito: 'en curso',
  proximoPaso: 'Seguir',
  actualizado: null,
})

describe('el tipo (puro)', () => {
  it('sin campo, vacío o desconocido es una app; acepta mayúsculas y espacios', () => {
    expect(leerTipo(undefined)).toBe('app')
    expect(leerTipo('')).toBe('app')
    expect(leerTipo('libro')).toBe('app')
    expect(leerTipo(3)).toBe('app')
    expect(leerTipo('herramienta')).toBe('herramienta')
    expect(leerTipo(' Juego ')).toBe('juego')
  })

  it('el control solo marca un valor que no existe', () => {
    expect(tipoDesconocido(undefined)).toBeNull()
    expect(tipoDesconocido('juego')).toBeNull()
    expect(tipoDesconocido('app')).toBeNull()
    expect(tipoDesconocido('libro')).toBe('libro')
    expect(tipoDesconocido(3)).toBe('3')
  })

  it('el hito 9 se nombra según el tipo, aunque estado.md diga otro; los demás no cambian', () => {
    expect(nombreDelHito(9, 'herramienta', 'Lanzamiento')).toBe('Ponerla en uso')
    expect(nombreDelHito(9, 'herramienta', '')).toBe('Ponerla en uso')
    expect(nombreDelHito(9, 'app', 'Lanzamiento')).toBe('Lanzamiento')
    // Un juego no tiene hitos (D-403): lo escrito queda como está.
    expect(nombreDelHito(9, 'juego', 'Ponerla en uso')).toBe('Ponerla en uso')
    expect(nombreDelHito(7, 'herramienta', 'Construcción')).toBe('Construcción')
    expect(nombreDelHito(null, 'herramienta', 'Sin hito')).toBe('Sin hito')
  })

  it('el aviso sale solo si el proyecto ya pasó un hito que cambia', () => {
    expect(avisoAlCambiarTipo('Alfa', 'herramienta', null)).toBeNull()
    expect(avisoAlCambiarTipo('Alfa', 'herramienta', 0)).toBeNull()
    expect(avisoAlCambiarTipo('Alfa', 'herramienta', 1)).toBeNull()
    expect(avisoAlCambiarTipo('Alfa', 'herramienta', 2)).toBe(
      'Alfa ahora es una herramienta personal. Sus hitos 1, 2, 9 y 10 cambian.',
    )
    expect(avisoAlCambiarTipo('Beta', 'juego', 10)).toBe(
      'Beta ahora es un juego: deja de mostrar los hitos. Sus documentos quedan como están.',
    )
    expect(avisoAlCambiarTipo('Beta', 'app', 9, 'herramienta')).toBe(
      'Beta ahora es una app. Sus hitos 1, 2, 9 y 10 cambian.',
    )
    expect(pedidoAlCambiarTipo('Alfa', 'herramienta')).toContain('Alfa pasó a herramienta personal: revisa')
  })
})

describe('la ficha', () => {
  it('cambiar el tipo lo escribe en una herramienta o un juego y lo saca en una app, sin tocar lo demás', () => {
    const conNombre = ficha({ nombre: 'Alfa visible', otraCosa: [1] })
    const h = cambiarTipo(conNombre, 'herramienta')
    if (typeof h === 'string') throw new Error(h)
    const texto = serializarMetadatos(h)
    expect(JSON.parse(texto)).toMatchObject({ tipo: 'herramienta', nombre: 'Alfa visible', otraCosa: [1] })
    const app = cambiarTipo(leerMetadatos(texto), 'app')
    if (typeof app === 'string') throw new Error(app)
    const json = JSON.parse(serializarMetadatos(app))
    expect(json).not.toHaveProperty('tipo')
    expect(json).toMatchObject({ nombre: 'Alfa visible', estado: 'en-uso' })
  })

  it('una ficha dañada o sin ficha no se toca', () => {
    expect(cambiarTipo(null, 'juego')).toBe('Primero elige un estado: así se crea la ficha.')
    expect(typeof cambiarTipo(leerMetadatos('{'), 'juego')).toBe('string')
  })

  it('cambiar el estado conserva el tipo (como un Iridium viejo, que no lo conoce)', () => {
    const r = cambiarEstado(ficha({ tipo: 'juego' }), 'pausado')
    if (typeof r === 'string') throw new Error(r)
    expect(JSON.parse(serializarMetadatos(r))).toMatchObject({ estado: 'pausado', tipo: 'juego' })
  })
})

describe('la tarjeta', () => {
  it('lleva el tipo y nombra el hito 9 de una herramienta «Ponerla en uso»', () => {
    const t = armarTarjeta({
      nombre: 'Alfa',
      ruta: 'R/Alfa',
      metadatos: ficha({ tipo: 'herramienta' }),
      guia: guia(9, 'Lanzamiento'),
      icono: null,
      preguntas: sinPreguntas,
    })
    expect(t.tipo).toBe('herramienta')
    expect(t.hito?.nombre).toBe('Ponerla en uso')
  })

  it('sin campo, o con uno que no existe, es una app y el hito queda como está', () => {
    for (const metadatos of [ficha(), ficha({ tipo: 'libro' })]) {
      const t = armarTarjeta({
        nombre: 'Beta',
        ruta: 'R/Beta',
        metadatos,
        guia: guia(9, 'Lanzamiento'),
        icono: null,
        preguntas: sinPreguntas,
      })
      expect(t.tipo).toBe('app')
      expect(t.hito?.nombre).toBe('Lanzamiento')
    }
  })
})

describe('el control', () => {
  const archivos = (ficha: string | null): ArchivosControl => ({
    estados: [],
    trabajo: null,
    respuestas: new Map(),
    documentos: [],
    frentes: [],
    ficha,
  })

  it('marca un tipo que no existe, en su línea', () => {
    const texto = JSON.stringify({ version: 1, estado: 'idea', tipo: 'libro' }, null, 2)
    expect(reglaFicha(archivos(texto))).toEqual([
      {
        regla: 'ficha',
        archivo: '.proyecto.json',
        linea: 4,
        texto: 'el tipo «libro» no existe: es `herramienta`, `juego` o `espacio`; una app no lleva el campo',
      },
    ])
  })

  it('no dice nada sin ficha, con una rota, sin tipo o con uno que existe', () => {
    expect(reglaFicha(archivos(null))).toEqual([])
    expect(reglaFicha(archivos('{'))).toEqual([])
    expect(reglaFicha(archivos('{"version":1,"estado":"idea"}'))).toEqual([])
    expect(reglaFicha(archivos('{"version":1,"estado":"idea","tipo":"juego"}'))).toEqual([])
  })
})

describe('con carpetas de verdad', () => {
  let raiz: string
  beforeEach(async () => {
    raiz = await mkdtemp(join(tmpdir(), 'iridium-tp1-'))
  })
  afterEach(async () => {
    await rm(raiz, { recursive: true, force: true })
  })
  const plantillas = join(
    import.meta.dirname,
    '..',
    'recursos',
    'plugins',
    'iridium',
    'skills',
    'iridium',
    'plantillas',
  )
  const leerFicha = async (ruta: string) => JSON.parse(await readFile(join(ruta, '.proyecto.json'), 'utf8'))

  it('Nuevo proyecto escribe el tipo de una herramienta y no el de una app', async () => {
    const h = await crearProyecto(raiz, 'Alfa', plantillas, new Date(2026, 10, 29), 'herramienta')
    const a = await crearProyecto(raiz, 'Beta', plantillas, new Date(2026, 10, 29))
    if (!h.ok || !a.ok) throw new Error('no se creó')
    expect(await leerFicha(h.ruta)).toMatchObject({ estado: 'idea', tipo: 'herramienta' })
    expect(await leerFicha(a.ruta)).not.toHaveProperty('tipo')
    expect(await controlarProyecto(h.ruta)).toEqual([])
  })

  it('el menú cambia el tipo y el estado sin perderse uno al otro; el control marca uno escrito a mano', async () => {
    const r = await crearProyecto(raiz, 'Gamma', plantillas)
    if (!r.ok) throw new Error(r.mensaje)
    expect(await cambiarTipoProyecto(raiz, r.ruta, 'juego')).toEqual({ ok: true })
    expect(await cambiarEstadoProyecto(raiz, r.ruta, 'en-desarrollo')).toEqual({ ok: true })
    expect(await leerFicha(r.ruta)).toMatchObject({ tipo: 'juego', estado: 'en-desarrollo' })
    const f = await leerFicha(r.ruta)
    await writeFile(join(r.ruta, '.proyecto.json'), JSON.stringify({ ...f, tipo: 'novela' }, null, 2))
    const avisos = await controlarProyecto(r.ruta)
    expect(avisos?.map((a) => a.regla)).toEqual(['ficha'])
  })
})

// Calidad del frente (paso 8, 2026-12-02): lo que puede llegar escrito a mano, o por otra PC, a la ficha.
describe('los casos raros (paso 8)', () => {
  const archivos = (ficha: string): ArchivosControl => ({
    estados: [],
    trabajo: null,
    respuestas: new Map(),
    documentos: [],
    frentes: [],
    ficha,
  })
  const tarjeta = (extra: Record<string, unknown>) =>
    armarTarjeta({
      nombre: 'Alfa',
      ruta: 'R/Alfa',
      metadatos: ficha(extra),
      guia: guia(9, 'Lanzamiento'),
      icono: null,
      preguntas: sinPreguntas,
    })

  it('«Herramienta» a mano: la tarjeta la lee bien y el control dice cómo se escribe', () => {
    expect(tarjeta({ tipo: 'Herramienta' }).tipo).toBe('herramienta')
    expect(tarjeta({ tipo: 'Herramienta' }).hito?.nombre).toBe('Ponerla en uso')
    const [aviso] = reglaFicha(archivos('{"version":1,"estado":"idea","tipo":" Juego"}'))
    expect(aviso?.texto).toBe('el tipo se escribe `juego`, en minúscula y sin espacios (dice « Juego»)')
  })

  it('un tipo que no es texto, o null, es una app; null no se marca y el menú lo limpia', () => {
    expect(tarjeta({ tipo: ['juego'] }).tipo).toBe('app')
    expect(tarjeta({ tipo: null }).tipo).toBe('app')
    expect(reglaFicha(archivos('{"version":1,"estado":"idea","tipo":null}'))).toEqual([])
    expect(reglaFicha(archivos('{"version":1,"estado":"idea","tipo":{"a":1}}'))[0]?.texto).toContain(
      '{"a":1}',
    )
    const r = cambiarTipo(ficha({ tipo: null }), 'app')
    if (typeof r === 'string') throw new Error(r)
    expect(JSON.parse(serializarMetadatos(r))).not.toHaveProperty('tipo')
  })

  it('una ficha con BOM (la guardó el Bloc de notas) se controla igual', () => {
    const [aviso] = reglaFicha(archivos('\uFEFF{"version":1,"estado":"idea","tipo":"libro"}'))
    expect(aviso?.regla).toBe('ficha')
  })

  it('un Iridium viejo que reescribe la ficha entera sin conocer el tipo lo conserva', () => {
    // Lo que hace un Iridium anterior a TP-I1: lee, cambia el estado y guarda con `otros`.
    const vieja = leerMetadatos(JSON.stringify({ version: 1, estado: 'en-uso', tipo: 'herramienta', x: 1 }))
    const r = cambiarEstado(vieja, 'pausado')
    if (typeof r === 'string') throw new Error(r)
    expect(JSON.parse(serializarMetadatos(r))).toMatchObject({ tipo: 'herramienta', x: 1, estado: 'pausado' })
  })
})

describe('los casos raros con carpetas (paso 8)', () => {
  let raiz: string
  beforeEach(async () => {
    raiz = await mkdtemp(join(tmpdir(), 'iridium-tp1-raros-'))
  })
  afterEach(async () => {
    await rm(raiz, { recursive: true, force: true })
  })

  it('con la ficha rota, cambiar el tipo no la toca', async () => {
    const ruta = join(raiz, 'Alfa')
    await mkdir(ruta)
    await writeFile(join(ruta, '.proyecto.json'), '{ "version": 1, "estado": ')
    const r = await cambiarTipoProyecto(raiz, ruta, 'herramienta')
    expect(r).toMatchObject({ ok: false })
    expect(await readFile(join(ruta, '.proyecto.json'), 'utf8')).toBe('{ "version": 1, "estado": ')
  })
})
