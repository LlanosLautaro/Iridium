// AN-I2 (frente Android): contestar y anotar ideas desde el celular, con el servidor de verdad en un puerto libre y
// proyectos de verdad en carpetas temporales. Lo que se contesta desde el celular deja el mismo `respuestas/Q-n.md`
// que desde la Bandeja de la PC; una idea con foto va a `trabajo.md` y su foto a `docs/ideas/T-n/`, como desde Ideas;
// un envío que llega dos veces (la app reintentó) se hace una vez, aunque la PC se haya cerrado en el medio.
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { alLlegar } from '../movil/src/archivo-respuesta'
import type {
  BandejaCelular,
  IdeasCelular,
  PreguntaEntera,
  ResultadoIdeaCelular,
  ResultadoRespuesta,
} from '../src/compartido/celular'
import type { PendienteVista, TarjetaProyecto } from '../src/compartido/puente'
import { PROVISIONAL, borradorVacio as vacioPc } from '../src/compartido/respuestas'
import { ordenBandeja, sinMarcas, textoPlano } from '../src/main/app/celular'
import { anotarIdea, ideasDeProyecto, lugarDeSueltas } from '../src/main/app/ideas'
import { Pendientes } from '../src/main/app/pendientes'
import { idDeProyecto } from '../src/main/core/celular'
import { ArchivoBorradores } from '../src/main/infra/borradores'
import { archivoCelular } from '../src/main/infra/celular'
import { redFalsa } from '../src/main/infra/red-local'
import { Celular, mismoBorrador } from '../src/main/puente/celular'
import { porQueNoCuenta } from '../src/renderer/secciones/pendientes/cambioAfuera'

const ESTADO = `# Estado

**Última actualización:** 2026-12-06

## Preguntas abiertas
- **Q-7 — ¿La galería muestra una lista o una grilla?**
  Tipo: decisión
  Contexto: la lista entra más; la grilla se ve mejor con **fotos** (\`04-ux.md\` › W-3).
  Opciones: A) Lista (recomendada: entra más) · B) Grilla
- **Q-8 — Probá la vista de fotos**
  Tipo: prueba · frena · Frente: Galería
  Contexto: con la versión nueva. Fijate:
  - [ ] Abre en menos de dos segundos
  - [ ] Filtrar por \`etiqueta\` muestra solo esas
- **Q-9 — Para más adelante**
  Tipo: consulta · en pausa

## Próximo paso
Seguir.
`

const README = '# Documentación\n\n**Framework:** 2026-12-01\n'
const TRABAJO =
  '# Trabajo\n\n## T-3 — Exportar como zip\nEstado: pendiente · Fecha: 2026-11-28 · Idea: usuario\n'

/** Un PNG de un punto, como el que achica el celular. */
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='

let base: string
let datos: string
let ideasSueltas: string
let ahora: number
let celular: Celular
let puerto: number
let clave: string
let pendientes: Pendientes
let conPegar = true

/** El borrador vacío, como lo manda el celular (sin imágenes). */
const borradorVacio = (puntos: number) => {
  const { imagenes: _, ...b } = vacioPc(puntos)
  return b
}

const ruta = (nombre: string) => join(base, nombre)

const tarjeta = (nombre: string): TarjetaProyecto => ({
  nombre,
  ruta: ruta(nombre),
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
})

async function proyecto(nombre: string) {
  const c = ruta(nombre)
  await mkdir(join(c, 'docs'), { recursive: true })
  await writeFile(join(c, 'docs', 'estado.md'), ESTADO)
  await writeFile(join(c, 'docs', 'README.md'), README)
  await writeFile(join(c, 'docs', 'trabajo.md'), TRABAJO)
}

const crear = () =>
  new Celular({
    archivo: archivoCelular(join(datos, 'celular.json')),
    red: redFalsa('falso'),
    puerto: 0,
    version: '9.9.9',
    proyectos: async () => ({
      tipo: 'lista',
      raiz: base,
      proyectos: [tarjeta('Alfa'), tarjeta('Beta')],
      iridium: { carpeta: '', ideas: null, skills: null, mudanza: null },
    }),
    preguntas: (r) => pendientes.proyecto(r),
    responder: (r, p) => pendientes.responder(r, p),
    ...(conPegar ? { pegar: (r, c, f) => pendientes.pegarImagen(r, c, f.mime, f.base64) } : {}),
    ideas: (r) => ideasDeProyecto(r ?? lugarDeSueltas(ideasSueltas)),
    anotar: (r, escrito, imagenes) =>
      anotarIdea(r ?? lugarDeSueltas(ideasSueltas), escrito, new Date('2026-12-06T12:00:00'), imagenes),
    alCambio: () => {},
    registrar: () => {},
    reloj: () => ahora,
  })

const pedir = (camino: string, o: { metodo?: string; cuerpo?: unknown; sinClave?: boolean } = {}) =>
  fetch(`http://127.0.0.1:${puerto}${camino}`, {
    method: o.metodo ?? (o.cuerpo === undefined ? 'GET' : 'POST'),
    headers: {
      ...(o.sinClave ? {} : { Authorization: `Bearer ${clave}` }),
      ...(o.cuerpo === undefined ? {} : { 'Content-Type': 'application/json' }),
    },
    ...(o.cuerpo === undefined ? {} : { body: JSON.stringify(o.cuerpo) }),
  })

async function emparejar(c: Celular) {
  const e = await c.emparejar()
  if (e.tipo !== 'emparejando') throw new Error(`no quedó emparejando: ${e.tipo}`)
  puerto = (c as unknown as { servidor: { puerto: number } }).servidor.puerto
  const r = await pedir('/api/emparejar', {
    cuerpo: { codigo: e.codigo, nombre: 'Pixel de prueba' },
    sinClave: true,
  })
  clave = ((await r.json()) as { clave: string }).clave
}

const alfa = () => idDeProyecto(ruta('Alfa'))
const beta = () => idDeProyecto(ruta('Beta'))

const responder = async (id: string, codigo: string, cuerpo: unknown) => {
  const r = await pedir(`/api/preguntas/${id}/${codigo}/respuesta`, { cuerpo })
  return { status: r.status, datos: (await r.json()) as ResultadoRespuesta }
}

beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-an2-'))
  datos = join(base, '.datos')
  ideasSueltas = join(base, 'Ideas')
  await mkdir(datos, { recursive: true })
  await mkdir(ideasSueltas, { recursive: true })
  await proyecto('Alfa')
  await proyecto('Beta')
  ahora = Date.parse('2026-12-06T10:00:00Z')
  pendientes = new Pendientes(new ArchivoBorradores(join(datos, 'borradores.json')), () => 1000)
  celular = crear()
  await emparejar(celular)
})

afterEach(async () => {
  await celular.cerrar()
  await rm(base, { recursive: true, force: true })
})

describe('la Bandeja en el celular', () => {
  it('trae las preguntas de todos los proyectos, primero las que frenan, enteras y en texto; sin las en pausa', async () => {
    const r = await pedir('/api/bandeja')
    expect(r.status).toBe(200)
    const { preguntas } = (await r.json()) as BandejaCelular
    expect(preguntas.map((q) => `${q.proyecto.nombre} ${q.codigo}`)).toEqual([
      'Alfa Q-8',
      'Beta Q-8',
      'Alfa Q-7',
      'Beta Q-7',
    ])
    const q7 = preguntas.find((q) => q.codigo === 'Q-7') as PreguntaEntera
    expect(q7.contexto).toContain('la grilla se ve mejor con fotos')
    expect(q7.contexto).not.toMatch(/<|Tipo:|Opciones:/)
    expect(q7.opciones).toEqual([
      { letra: 'A', texto: 'Lista (entra más)', recomendada: true },
      { letra: 'B', texto: 'Grilla', recomendada: false },
    ])
    const q8 = preguntas.find((q) => q.codigo === 'Q-8') as PreguntaEntera
    expect(q8).toMatchObject({ tipo: 'prueba', frena: true, frente: 'Galería', estado: 'sin-responder' })
    expect(q8.puntos).toEqual(['Abre en menos de dos segundos', 'Filtrar por etiqueta muestra solo esas'])
    expect(q8.borrador.marcas).toEqual([false, false])
  })

  it('una pregunta sola, por su proyecto y su código; la que no está, no', async () => {
    const r = await pedir(`/api/preguntas/${alfa()}/Q-7`)
    expect(((await r.json()) as PreguntaEntera).pregunta).toBe('¿La galería muestra una lista o una grilla?')
    expect((await pedir(`/api/preguntas/${alfa()}/Q-99`)).status).toBe(404)
    expect((await pedir('/api/preguntas/0123456789abcdef/Q-7')).status).toBe(404)
    expect((await pedir(`/api/preguntas/${alfa()}/Q-7`, { sinClave: true })).status).toBe(401)
  })

  it('el orden: frenan, sin responder y respondidas sin procesar', () => {
    const q = (codigo: string, frena: boolean, estado: PreguntaEntera['estado']) =>
      ({ codigo, frena, estado }) as PreguntaEntera
    expect(
      ordenBandeja([
        q('Q-1', false, 'respondida'),
        q('Q-2', false, 'a-medias'),
        q('Q-3', true, 'sin-responder'),
      ]).map((x) => x.codigo),
    ).toEqual(['Q-3', 'Q-2', 'Q-1'])
  })

  it('el contexto en texto y las casillas sin marcas de Markdown', () => {
    expect(textoPlano('<p>Uno &amp; <code>dos</code></p><ul><li>tres</li></ul>')).toBe('Uno & dos\n• tres')
    expect(sinMarcas('Abre **rápido** con `pnpm dev`')).toBe('Abre rápido con pnpm dev')
  })
})

describe('contestar desde el celular', () => {
  it('una decisión deja el mismo respuestas/Q-n.md que la Bandeja de la PC', async () => {
    const borrador = { ...borradorVacio(0), opcion: 'A', nota: 'La lista, por ahora' }
    const { status, datos: r } = await responder(alfa(), 'Q-7', {
      pedido: 'pedido-0001',
      huella: '',
      borrador,
    })
    expect(status).toBe(200)
    expect(r).toMatchObject({
      tipo: 'guardada',
      pregunta: { estado: 'respondida', borrador: { opcion: 'A' } },
    })
    // Lo mismo, desde la PC, en Beta.
    const pc = await pendientes.responder(ruta('Beta'), {
      codigo: 'Q-7',
      borrador: { ...borrador, imagenes: [] },
      huella: '',
      forzar: false,
    })
    expect(pc.tipo).toBe('guardado')
    const desdeCelular = await readFile(join(ruta('Alfa'), 'docs', 'respuestas', 'Q-7.md'), 'utf8')
    const desdePc = await readFile(join(ruta('Beta'), 'docs', 'respuestas', 'Q-7.md'), 'utf8')
    expect(desdeCelular).toBe(desdePc)
    expect(desdeCelular).toContain('**Opción:** A) Lista')
  })

  it('una prueba con sus casillas y su nota, o aprobada provisionalmente', async () => {
    const prueba = { ...borradorVacio(2), marcas: [true, false], notas: ['', 'Muestra también otras'] }
    await responder(alfa(), 'Q-8', { pedido: 'pedido-0002', huella: '', borrador: prueba })
    const escrita = await readFile(join(ruta('Alfa'), 'docs', 'respuestas', 'Q-8.md'), 'utf8')
    expect(escrita).toMatch(/\[x\] Abre en menos de dos segundos/)
    expect(escrita).toContain('Muestra también otras')

    const { datos: r } = await responder(beta(), 'Q-8', {
      pedido: 'pedido-0003',
      huella: '',
      borrador: borradorVacio(2),
      provisional: true,
    })
    expect(r).toMatchObject({ tipo: 'guardada', pregunta: { provisional: true } })
    expect(await readFile(join(ruta('Beta'), 'docs', 'respuestas', 'Q-8.md'), 'utf8')).toContain(PROVISIONAL)
  })

  it('el mismo envío dos veces se hace una; otro sobre una respuesta vieja dice «ya respondida»', async () => {
    const cuerpo = { pedido: 'pedido-0004', huella: '', borrador: { ...borradorVacio(0), opcion: 'B' } }
    expect((await responder(alfa(), 'Q-7', cuerpo)).status).toBe(200)
    const archivo = join(ruta('Alfa'), 'docs', 'respuestas', 'Q-7.md')
    const primera = await readFile(archivo, 'utf8')
    const otra = await responder(alfa(), 'Q-7', cuerpo)
    expect(otra).toMatchObject({ status: 200, datos: { tipo: 'guardada' } })
    expect(await readFile(archivo, 'utf8')).toBe(primera)

    // Otro envío, escrito sobre lo que había antes (huella vacía), con otra respuesta: no pisa.
    const pisar = await responder(alfa(), 'Q-7', {
      ...cuerpo,
      pedido: 'pedido-0005',
      borrador: { ...cuerpo.borrador, opcion: 'A' },
    })
    expect(pisar).toEqual({ status: 409, datos: { tipo: 'no', motivo: 'ya-respondida' } })
    expect(await readFile(archivo, 'utf8')).toBe(primera)
  })

  it('si la PC se cerró después de guardar, el reintento con lo mismo vale como guardado', async () => {
    const cuerpo = {
      pedido: 'pedido-0006',
      huella: '',
      borrador: { ...borradorVacio(0), opcion: 'B', nota: 'grilla ' },
    }
    expect((await responder(alfa(), 'Q-7', cuerpo)).status).toBe(200)
    // La PC se cierra y vuelve: ya no recuerda el envío, pero lo guardado es lo mismo que manda.
    await celular.cerrar()
    celular = crear()
    await celular.arrancar()
    puerto = (celular as unknown as { servidor: { puerto: number } }).servidor.puerto
    expect(await responder(alfa(), 'Q-7', cuerpo)).toMatchObject({ status: 200, datos: { tipo: 'guardada' } })
    expect(mismoBorrador(cuerpo.borrador, { ...cuerpo.borrador, nota: 'grilla' })).toBe(true)
    expect(mismoBorrador(cuerpo.borrador, { ...cuerpo.borrador, opcion: 'A' })).toBe(false)
  })

  it('una ya procesada por la IA no se cambia', async () => {
    await mkdir(join(ruta('Alfa'), 'docs', 'respuestas'), { recursive: true })
    await writeFile(
      join(ruta('Alfa'), 'docs', 'respuestas', 'Q-7.md'),
      '# Q-7 — ¿La galería muestra una lista o una grilla?\n\n**Opción:** A) Lista\n\n> Procesada el 2026-12-06 → D-1\n',
    )
    const { datos: r } = await responder(alfa(), 'Q-7', {
      pedido: 'pedido-0007',
      huella: 'x',
      borrador: { ...borradorVacio(0), opcion: 'B' },
    })
    expect(r).toEqual({ tipo: 'no', motivo: 'ya-procesada' })
  })

  it('rechaza formas raras: una opción que no es letra, sin identificador o sin clave', async () => {
    const mal = [
      { pedido: 'pedido-0008', huella: '', borrador: { ...borradorVacio(0), opcion: 'zz' } },
      { huella: '', borrador: borradorVacio(0) },
      { pedido: 'pedido-0009', huella: '', borrador: { ...borradorVacio(0), imagenes: ['Q-7/a.png'] } },
    ]
    for (const cuerpo of mal)
      expect((await pedir(`/api/preguntas/${alfa()}/Q-7/respuesta`, { cuerpo })).status).toBe(400)
    const sinClave = await pedir(`/api/preguntas/${alfa()}/Q-7/respuesta`, {
      cuerpo: { pedido: 'pedido-0010', huella: '', borrador: borradorVacio(0) },
      sinClave: true,
    })
    expect(sinClave.status).toBe(401)
  })
})

describe('un archivo de respuesta que no cuenta (T-338)', () => {
  const OTRO_TITULO = '# Q-7 — ¿Otra pregunta?\n\nLo que ya estaba escrito.\n'
  const archivo = () => join(ruta('Alfa'), 'docs', 'respuestas', 'Q-7.md')
  const dejar = async (texto: string) => {
    await mkdir(join(ruta('Alfa'), 'docs', 'respuestas'), { recursive: true })
    await writeFile(archivo(), texto)
  }
  const leerla = async () => (await (await pedir(`/api/preguntas/${alfa()}/Q-7`)).json()) as PreguntaEntera
  const mia = { ...borradorVacio(0), opcion: 'B', nota: 'La grilla' }

  it.each([
    ['con otro título', OTRO_TITULO, 'el título del archivo no coincide con esta pregunta'],
    ['vacío', '', 'el archivo está vacío'],
    [
      'sin lo que se contesta',
      '# Q-7 — ¿La galería muestra una lista o una grilla?\n',
      'al archivo le falta lo que se contesta',
    ],
  ])('%s: viaja con su motivo, y una app de antes no lo pisa', async (_, texto, porQue) => {
    await dejar(texto)
    const q = await leerla()
    expect(q).toMatchObject({ estado: 'sin-responder', sinContar: { porQue, texto: texto.trim() } })
    // El mismo motivo que dice la PC.
    const enPc = await pendientes.proyecto(ruta('Alfa'))
    const p = enPc.tipo === 'ok' ? enPc.pendientes.find((x) => x.codigo === 'Q-7') : undefined
    expect(porQueNoCuenta(p as PendienteVista).toLowerCase()).toContain(porQue)

    // Lo que manda una app de antes: la huella que leyó, sin decir que reemplaza.
    const viejo = await responder(alfa(), 'Q-7', { pedido: 'pedido-0101', huella: q.huella, borrador: mia })
    expect(viejo).toMatchObject({ status: 409, datos: { tipo: 'no', motivo: 'sin-contar' } })
    expect((viejo.datos as { mensaje?: string }).mensaje).toContain(porQue)
    expect(await readFile(archivo(), 'utf8')).toBe(texto)
  })

  it('«Reemplazar con la mía» guarda la respuesta, solo sobre el archivo que se vio', async () => {
    await dejar(OTRO_TITULO)
    const { huella } = await leerla()
    await dejar(`${OTRO_TITULO}Y algo más.\n`)
    const cambiado = await responder(alfa(), 'Q-7', {
      pedido: 'pedido-0102',
      huella,
      borrador: mia,
      reemplaza: true,
    })
    expect(cambiado).toMatchObject({ status: 409, datos: { motivo: 'sin-contar' } })
    expect(await readFile(archivo(), 'utf8')).toContain('Y algo más')

    const r = await responder(alfa(), 'Q-7', {
      pedido: 'pedido-0103',
      huella: (await leerla()).huella,
      borrador: mia,
      reemplaza: true,
    })
    expect(r).toMatchObject({ status: 200, datos: { tipo: 'guardada', pregunta: { estado: 'respondida' } } })
    expect((r.datos as { pregunta: PreguntaEntera }).pregunta.sinContar).toBeUndefined()
    expect(await readFile(archivo(), 'utf8')).toContain('**Opción:** B) Grilla')
  })

  it('si aparece después de leer la pregunta, no lo pisa ni dice que ya la contestaste', async () => {
    const { huella } = await leerla()
    await dejar(OTRO_TITULO)
    const foto = { mime: 'image/png', base64: 'iVBORw0KGgo=' }
    const r = await responder(alfa(), 'Q-7', {
      pedido: 'pedido-0104',
      huella,
      borrador: mia,
      fotos: [foto],
    })
    expect(r).toMatchObject({ status: 409, datos: { motivo: 'sin-contar' } })
    expect(await readFile(archivo(), 'utf8')).toBe(OTRO_TITULO)
    await expect(readdir(join(ruta('Alfa'), 'docs', 'respuestas', 'Q-7'))).rejects.toThrow()
  })

  it('si se borró mientras esperaba la PC, la respuesta se guarda; si pasó a contar, no la pisa', async () => {
    await dejar(OTRO_TITULO)
    const { huella } = await leerla()
    await rm(archivo())
    const cuerpo = { huella, borrador: mia, reemplaza: true }
    expect(await responder(alfa(), 'Q-7', { ...cuerpo, pedido: 'pedido-0105' })).toMatchObject({
      status: 200,
      datos: { tipo: 'guardada' },
    })
    const cuenta = '# Q-7 — ¿La galería muestra una lista o una grilla?\n\n**Opción:** A) Lista\n'
    await dejar(cuenta)
    expect(await responder(alfa(), 'Q-7', { ...cuerpo, pedido: 'pedido-0106' })).toMatchObject({
      status: 409,
      datos: { motivo: 'ya-respondida' },
    })
    expect(await readFile(archivo(), 'utf8')).toBe(cuenta)
  })

  it('sin archivo, o con una respuesta que cuenta, no viaja nada', async () => {
    expect((await leerla()).sinContar).toBeUndefined()
    await responder(alfa(), 'Q-7', { pedido: 'pedido-0107', huella: '', borrador: mia })
    const q = await leerla()
    expect(q.estado).toBe('respondida')
    expect(q.sinContar).toBeUndefined()
  })

  it('uno larguísimo va recortado', async () => {
    await dejar(`# Q-7 — ¿Otra?\n\n${'palabra '.repeat(3000)}`)
    const { sinContar } = await leerla()
    expect(sinContar?.cortado).toBe(true)
    expect(sinContar?.texto.length).toBeLessThan(7000)
  })
})

describe('la pregunta abierta en el celular, cuando la PC la manda de nuevo (T-338)', () => {
  const q = (c: Partial<PreguntaEntera>) =>
    ({ codigo: 'Q-7', estado: 'sin-responder', huella: '', ...c }) as PreguntaEntera
  const conArchivo = q({ huella: 'a', sinContar: { porQue: 'el archivo está vacío', texto: '' } })

  it('el archivo aparece o cambia: se ve; se borra o pasa a contar: el aviso se va', () => {
    expect(alLlegar(q({}), conArchivo, true)).toBe(conArchivo)
    const otro = { ...conArchivo, huella: 'b' }
    expect(alLlegar(conArchivo, otro, true)).toBe(otro)
    expect(alLlegar(conArchivo, q({}), true)).toEqual(q({}))
    const respondida = q({ huella: 'c', estado: 'respondida' })
    expect(alLlegar(conArchivo, respondida, false)).toBe(respondida)
  })

  it('con algo escrito, una respuesta que ahora cuenta no se pisa: queda la huella de antes', () => {
    const r = alLlegar(conArchivo, q({ huella: 'c', estado: 'respondida' }), true)
    expect(r.sinContar).toBeUndefined()
    expect(r.huella).toBe('a')
  })

  it('sin un archivo que no cuenta, lo abierto no cambia', () => {
    const abierta = q({})
    expect(alLlegar(abierta, q({ huella: 'c', estado: 'respondida' }), false)).toBe(abierta)
    expect(alLlegar(abierta, undefined, false)).toBe(abierta)
    expect(alLlegar(conArchivo, { ...conArchivo }, true)).toBe(conArchivo)
  })
})

describe('una respuesta con fotos (T-320)', () => {
  const foto = { mime: 'image/png', base64: PNG }
  const carpeta = () => join(ruta('Alfa'), 'docs', 'respuestas', 'Q-7')
  const fotosEnDisco = () => readdir(carpeta()).catch(() => [])
  const archivo = () => readFile(join(ruta('Alfa'), 'docs', 'respuestas', 'Q-7.md'), 'utf8')
  const leer = async () => (await (await pedir(`/api/preguntas/${alfa()}/Q-7`)).json()) as PreguntaEntera
  const con = (pedido: string, huella: string, o: Record<string, unknown> = {}) => ({
    pedido,
    huella,
    borrador: { ...borradorVacio(0), opcion: 'B' },
    ...o,
  })

  it('quedan en la carpeta de la respuesta, como las pegadas en la PC', async () => {
    expect((await leer()).puedeFotos).toBe(true)
    const r = await responder(alfa(), 'Q-7', con('pedido-f001', '', { fotos: [foto, foto] }))
    expect(r).toMatchObject({ status: 200, datos: { tipo: 'guardada', pregunta: { imagenes: 2 } } })
    const fotos = await fotosEnDisco()
    expect(fotos).toHaveLength(2)
    for (const f of fotos) expect(await archivo()).toContain(`](Q-7/${f})`)
  })

  it('corregirla conserva las que tenía, suma las nuevas, y las quita solo si se pide', async () => {
    await responder(alfa(), 'Q-7', con('pedido-f002', '', { fotos: [foto] }))
    // Una app de antes corrige sin decir nada de las imágenes.
    await responder(alfa(), 'Q-7', con('pedido-f003', (await leer()).huella))
    expect((await leer()).imagenes).toBe(1)
    await responder(alfa(), 'Q-7', con('pedido-f004', (await leer()).huella, { fotos: [foto] }))
    expect((await leer()).imagenes).toBe(2)
    const sin = con('pedido-f005', (await leer()).huella, { sinLasDeAntes: true, fotos: [foto] })
    await responder(alfa(), 'Q-7', sin)
    expect((await leer()).imagenes).toBe(1)
  })

  it('el mismo envío con la PC cerrada en el medio no repite las fotos; si cambió en la PC, no deja ninguna', async () => {
    const cuerpo = con('pedido-f006', '', { fotos: [foto] })
    await responder(alfa(), 'Q-7', cuerpo)
    await celular.cerrar()
    celular = crear()
    await celular.arrancar()
    puerto = (celular as unknown as { servidor: { puerto: number } }).servidor.puerto
    expect(await responder(alfa(), 'Q-7', cuerpo)).toMatchObject({ datos: { tipo: 'guardada' } })
    expect(await fotosEnDisco()).toHaveLength(1)
    const otra = con('pedido-f007', '', { fotos: [foto], borrador: { ...borradorVacio(0), opcion: 'A' } })
    expect(await responder(alfa(), 'Q-7', otra)).toMatchObject({ datos: { motivo: 'ya-respondida' } })
    expect(await fotosEnDisco()).toHaveLength(1)
  })

  it('si en la PC quedó lo mismo sin las fotos, no se da por guardada', async () => {
    await responder(alfa(), 'Q-7', con('pedido-f008', ''))
    const r = await responder(alfa(), 'Q-7', con('pedido-f009', '', { fotos: [foto] }))
    expect(r.datos).toEqual({ tipo: 'no', motivo: 'ya-respondida' })
  })

  it('una PC que no las recibe no las ofrece ni las pierde en silencio; más de cinco no entran', async () => {
    const seis = con('pedido-f010', '', { fotos: Array.from({ length: 6 }, () => foto) })
    expect((await pedir(`/api/preguntas/${alfa()}/Q-7/respuesta`, { cuerpo: seis })).status).toBe(400)
    await celular.cerrar()
    conPegar = false
    try {
      celular = crear()
      await celular.arrancar()
    } finally {
      conPegar = true
    }
    puerto = (celular as unknown as { servidor: { puerto: number } }).servidor.puerto
    expect(await leer()).not.toHaveProperty('puedeFotos')
    const r = await responder(alfa(), 'Q-7', con('pedido-f011', '', { fotos: [foto] }))
    expect(r.datos).toMatchObject({ tipo: 'no', motivo: 'error' })
    expect((await leer()).estado).toBe('sin-responder')
  })
})

describe('anotar ideas desde el celular', () => {
  const anotar = async (cuerpo: unknown) => {
    const r = await pedir('/api/ideas', { cuerpo })
    return { status: r.status, datos: (await r.json()) as ResultadoIdeaCelular }
  }

  it('una idea con foto va a trabajo.md y su foto a docs/ideas, como desde Ideas; la lista la muestra primero', async () => {
    const { status, datos: r } = await anotar({
      pedido: 'idea-0001',
      proyecto: alfa(),
      texto: 'Marcar en rojo lo que cambia\nComo en la foto del cuaderno',
      fotos: [{ mime: 'image/png', base64: PNG }],
    })
    expect(status).toBe(200)
    expect(r).toEqual({ tipo: 'anotada', codigo: 'T-4' })
    const trabajo = await readFile(join(ruta('Alfa'), 'docs', 'trabajo.md'), 'utf8')
    expect(trabajo).toMatch(
      /## T-4 — Marcar en rojo lo que cambia\nEstado: nueva · Idea: usuario · Fecha: 2026-12-06/,
    )
    const nota = await readFile(join(ruta('Alfa'), 'docs', 'ideas', 'T-4.md'), 'utf8')
    expect(nota).toContain('Como en la foto del cuaderno')
    expect(await readdir(join(ruta('Alfa'), 'docs', 'ideas', 'T-4'))).toHaveLength(1)

    const lista = (await (await pedir(`/api/ideas/${alfa()}`)).json()) as IdeasCelular
    expect(lista.sinFramework).toBe(false)
    expect(lista.ideas.map((i) => `${i.codigo} ${i.estado}`)).toEqual(['T-4 sin-evaluar', 'T-3 aprobada'])
  })

  it('suelta, va a las ideas del inicio', async () => {
    const { datos: r } = await anotar({
      pedido: 'idea-0002',
      proyecto: null,
      texto: 'Una app de recetas',
      fotos: [],
    })
    expect(r.tipo).toBe('anotada')
    expect(await readFile(join(ideasSueltas, 'sueltas.md'), 'utf8')).toContain('Una app de recetas')
    const lista = (await (await pedir('/api/ideas/sueltas')).json()) as IdeasCelular
    expect(lista.ideas.map((i) => i.titulo)).toEqual(['Una app de recetas'])
  })

  it('el mismo envío dos veces anota una sola idea', async () => {
    const cuerpo = { pedido: 'idea-0003', proyecto: alfa(), texto: 'Solo una vez', fotos: [] }
    const [a, b] = await Promise.all([anotar(cuerpo), anotar(cuerpo)])
    expect(a.datos).toEqual(b.datos)
    const trabajo = await readFile(join(ruta('Alfa'), 'docs', 'trabajo.md'), 'utf8')
    expect(trabajo.match(/Solo una vez/g)).toHaveLength(1)
  })

  it('sin nada escrito ni fotos, o en un proyecto que ya no está, lo dice', async () => {
    expect(
      (await anotar({ pedido: 'idea-0004', proyecto: alfa(), texto: '  ', fotos: [] })).datos,
    ).toMatchObject({
      tipo: 'no',
      motivo: 'error',
    })
    expect(
      (await anotar({ pedido: 'idea-0005', proyecto: '0123456789abcdef', texto: 'Hola', fotos: [] })).datos,
    ).toMatchObject({ tipo: 'no', motivo: 'no-esta' })
  })

  it('rechaza lo que no es una foto, más de cinco o una de más de 5 MB', async () => {
    const foto = { mime: 'image/png', base64: PNG }
    const mal = [
      { pedido: 'idea-0006', proyecto: alfa(), texto: 'x', fotos: [{ mime: 'text/html', base64: PNG }] },
      { pedido: 'idea-0007', proyecto: alfa(), texto: 'x', fotos: Array.from({ length: 6 }, () => foto) },
      {
        pedido: 'idea-0008',
        proyecto: alfa(),
        texto: 'x',
        fotos: [{ mime: 'image/png', base64: 'A'.repeat(7_100_000) }],
      },
      { pedido: 'idea-0009', proyecto: 'C:\\Proyectos\\Alfa', texto: 'x', fotos: [] },
    ]
    for (const cuerpo of mal) expect((await pedir('/api/ideas', { cuerpo })).status).toBe(400)
  })
})
