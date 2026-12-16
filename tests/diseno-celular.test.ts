// Diseño de un proyecto en el celular (frente Android, T-274, maqueta `movil-proyecto` › Diseño): con el servidor de
// verdad en un puerto libre y un proyecto con maquetas en una carpeta temporal. El celular ve las maquetas por sección
// como Diseño de la PC (si ya están en la app, sus versiones, cuáles son de celular) y pide cada una dibujada, chica o
// entera; solo las de la tabla de Pantallas y sus versiones, nunca otro archivo del proyecto.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { ARCHIVO_MAQUETA, type DisenoCelular, type ImagenMaquetaCelular } from '../src/compartido/celular'
import type { TarjetaProyecto } from '../src/compartido/puente'
import { disenoCelular, esDeCelular, maquetaDeArchivo } from '../src/main/app/celular'
import { vistaDiseno } from '../src/main/app/diseno'
import { idDeProyecto } from '../src/main/core/celular'
import { archivoCelular } from '../src/main/infra/celular'
import { ArchivoVistos } from '../src/main/infra/diseno/vistos'
import { redFalsa } from '../src/main/infra/red-local'
import { Celular, type DisenoParaCelular } from '../src/main/puente/celular'

let base: string
let celular: Celular
let puerto: number
let clave: string
let dibujadas: { archivo: string; huella: string; tam: string }[]
let vistas: number

const tarjeta = (nombre: string): TarjetaProyecto => ({
  nombre,
  ruta: join(base, nombre),
  inicial: nombre[0] ?? '?',
  estado: 'en-desarrollo',
  descripcion: '',
  archivado: false,
  reemplazadoPor: null,
  icono: null,
  problema: null,
  hito: { numero: 7, nombre: 'Construcción', proximoPaso: 'Seguir' },
  preguntas: { sinResponder: 0, frenan: 0, respondidas: 0 },
  revision: 0,
  skills: 0,
  framework: null,
  ultimoCambio: null,
})

const README = `# Diseño

## Pantallas
| Pantalla | Sección | Archivo | En la app |
|---|---|---|---|
| Comparar dos paquetes | Paquetes | pantallas/comparar.html | — |
| La lista de paquetes | Paquetes | pantallas/lista.html | 2026-12-02 10:30 |
| Inicio en el celular | Inicio | pantallas/movil-inicio.html | — |
| Una rota | Inicio | pantallas/rota.html | — |
`
const html = (titulo: string, extra = '', hoja = '../tokens.css') =>
  `<!doctype html><html><head><link rel="stylesheet" href="${hoja}">${extra}</head><body><h1>${titulo}</h1></body></html>`

/** Un proyecto con cuatro maquetas (una rota: le falta su hoja) y dos versiones de la primera. */
async function armarProyecto(): Promise<void> {
  const d = join(base, 'Alfa', 'docs', 'diseno')
  await mkdir(join(d, 'pantallas'), { recursive: true })
  await mkdir(join(d, 'versiones', 'comparar'), { recursive: true })
  await writeFile(join(d, 'README.md'), README)
  await writeFile(join(d, 'tokens.css'), ':root {\n  --fondo: #000; /* el fondo */\n}\n')
  await writeFile(join(d, 'pantallas', 'comparar.html'), html('Comparar'))
  await writeFile(join(d, 'pantallas', 'lista.html'), html('Lista'))
  await writeFile(join(d, 'pantallas', 'movil-inicio.html'), html('Inicio'))
  await writeFile(
    join(d, 'pantallas', 'rota.html'),
    html('Rota', '<link rel="stylesheet" href="../falta.css">'),
  )
  await writeFile(
    join(d, 'versiones', 'comparar', 'a.html'),
    html('A', '<meta name="descripcion" content="Con las diferencias en rojo">', '../../tokens.css'),
  )
  await writeFile(join(d, 'versiones', 'comparar', 'b.html'), html('B', '', '../../tokens.css'))
  await mkdir(join(base, 'Beta'), { recursive: true })
}

const diseno = (): DisenoParaCelular => ({
  vista: (ruta) => {
    vistas++
    return vistaDiseno(ruta, 'maqueta://prueba/', new ArchivoVistos(join(base, 'vistos.json')))
  },
  imagen: async (_ruta, archivo, huella, tam) => {
    dibujadas.push({ archivo, huella, tam })
    return `data:image/jpeg;base64,${tam}`
  },
})

const crear = (conDiseno: boolean) =>
  new Celular({
    archivo: archivoCelular(join(base, 'celular.json')),
    red: redFalsa('falso'),
    puerto: 0,
    version: '9.9.9',
    proyectos: async () => ({
      tipo: 'lista',
      raiz: base,
      proyectos: [tarjeta('Alfa'), tarjeta('Beta')],
      iridium: { carpeta: '', ideas: null, skills: null, mudanza: null },
    }),
    preguntas: async (ruta) => ({ tipo: 'ok', ruta, pendientes: [] }),
    responder: async () => ({ tipo: 'error', mensaje: 'no' }),
    ideas: async () => ({ tipo: 'ok', ideas: [] }),
    anotar: async () => ({ tipo: 'error', mensaje: 'no' }),
    ...(conDiseno ? { diseno: diseno() } : {}),
    alCambio: () => {},
    registrar: () => {},
  })

const pedir = (camino: string) =>
  fetch(`http://127.0.0.1:${puerto}${camino}`, { headers: { Authorization: `Bearer ${clave}` } })
const alfa = () => idDeProyecto(join(base, 'Alfa'))
const imagen = (tam: string, archivo: string, id = alfa()) =>
  pedir(`/api/diseno/${id}/${tam}/${encodeURIComponent(archivo)}`)

async function arrancar(conDiseno = true): Promise<void> {
  celular = crear(conDiseno)
  const e = await celular.emparejar()
  if (e.tipo !== 'emparejando') throw new Error(`no quedó emparejando: ${e.tipo}`)
  puerto = (celular as unknown as { servidor: { puerto: number } }).servidor.puerto
  const r = await fetch(`http://127.0.0.1:${puerto}/api/emparejar`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ codigo: e.codigo, nombre: 'Pixel de prueba' }),
  })
  clave = ((await r.json()) as { clave: string }).clave
}

beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-t274-'))
  dibujadas = []
  vistas = 0
  await armarProyecto()
})

afterEach(async () => {
  await celular?.cerrar()
  await rm(base, { recursive: true, force: true })
})

describe('Diseño en el celular', () => {
  it('las maquetas van por sección, con si están en la app, si son de celular, si están rotas y sus versiones', async () => {
    await arrancar()
    const r = await pedir(`/api/diseno/${alfa()}`)
    expect(r.status).toBe(200)
    const d = (await r.json()) as DisenoCelular
    if (d.tipo !== 'diseno') throw new Error('sin diseño')
    expect(d.grupos.map((g) => g.seccion)).toEqual(['Paquetes', 'Inicio'])
    const [comparar, lista] = d.grupos[0]?.maquetas ?? []
    expect(comparar).toMatchObject({
      archivo: 'pantallas/comparar.html',
      nombre: 'Comparar dos paquetes',
      enLaApp: null,
      rota: null,
      alta: false,
    })
    expect(comparar?.versiones).toEqual([
      { archivo: 'versiones/comparar/a.html', letra: 'A', descripcion: 'Con las diferencias en rojo' },
      { archivo: 'versiones/comparar/b.html', letra: 'B', descripcion: null },
    ])
    expect(lista?.enLaApp).toBe('2026-12-02 10:30')
    const [movil, rota] = d.grupos[1]?.maquetas ?? []
    expect(movil?.alta).toBe(true)
    expect(rota?.rota).toContain('falta.css')
    // Sin rutas de la PC: lo que viaja es relativo a docs/diseno/.
    expect(JSON.stringify(d)).not.toContain(base.replaceAll('\\', '\\\\'))
  })

  it('un proyecto sin maquetas dice sin-diseno; uno que no está, 404', async () => {
    await arrancar()
    const beta = (await (
      await pedir(`/api/diseno/${idDeProyecto(join(base, 'Beta'))}`)
    ).json()) as DisenoCelular
    expect(beta).toEqual({ tipo: 'sin-diseno' })
    expect((await pedir('/api/diseno/0123456789abcdef')).status).toBe(404)
  })

  it('una maqueta o una versión se pide dibujada, chica o entera, con su huella', async () => {
    await arrancar()
    const chica = (await (await imagen('mini', 'pantallas/comparar.html')).json()) as ImagenMaquetaCelular
    expect(chica.imagen).toBe('data:image/jpeg;base64,mini')
    const entera = (await (
      await imagen('entera', 'versiones/comparar/b.html')
    ).json()) as ImagenMaquetaCelular
    expect(entera.imagen).toBe('data:image/jpeg;base64,entera')
    expect(dibujadas.map((x) => [x.archivo, x.tam])).toEqual([
      ['pantallas/comparar.html', 'mini'],
      ['versiones/comparar/b.html', 'entera'],
    ])
    expect(dibujadas[0]?.huella).toMatch(/\S/)
  })

  it('nunca dibuja otro archivo: fuera de la tabla, rota, con .. o que no es una maqueta', async () => {
    await arrancar()
    expect((await imagen('entera', 'tokens.css')).status).toBe(400)
    expect((await imagen('entera', '../../secreto.html')).status).toBe(400)
    expect((await imagen('entera', 'pantallas/../README.html')).status).toBe(400)
    expect((await imagen('mini', '/pantallas/lista.html')).status).toBe(400)
    expect((await imagen('entera', 'pantallas/otra.html')).status).toBe(404)
    expect((await imagen('entera', 'pantallas/rota.html')).status).toBe(404)
    expect((await imagen('enorme', 'pantallas/lista.html')).status).toBe(404)
    expect(dibujadas).toEqual([])
  })

  it('las miniaturas seguidas no vuelven a leer la carpeta; la lista sí, siempre al día', async () => {
    await arrancar()
    await pedir(`/api/diseno/${alfa()}`)
    for (const a of ['pantallas/comparar.html', 'pantallas/lista.html', 'pantallas/movil-inicio.html'])
      await imagen('mini', a)
    expect(vistas).toBe(1)
    await pedir(`/api/diseno/${alfa()}`)
    expect(vistas).toBe(2)
  })

  it('una Iridium sin Diseño para el celular contesta 404 (la app dice que la actualices)', async () => {
    await arrancar(false)
    expect((await pedir(`/api/diseno/${alfa()}`)).status).toBe(404)
    expect((await imagen('mini', 'pantallas/lista.html')).status).toBe(404)
  })
})

describe('lo que arma la PC para Diseño del celular', () => {
  it('una maqueta es de celular por su archivo o su nombre', () => {
    expect(esDeCelular({ archivo: 'pantallas/movil-chat.html', nombre: 'El chat' })).toBe(true)
    expect(esDeCelular({ archivo: 'pantallas/inicio.html', nombre: 'Inicio en el teléfono' })).toBe(true)
    expect(esDeCelular({ archivo: 'pantallas/inicio.html', nombre: 'Inicio' })).toBe(false)
  })

  it('sin la tabla, sin maquetas; una sección vacía no va', () => {
    expect(disenoCelular({ tipo: 'sin-diseno', conCodigo: true })).toEqual({ tipo: 'sin-diseno' })
    expect(maquetaDeArchivo({ tipo: 'sin-diseno', conCodigo: false }, 'pantallas/a.html')).toBeNull()
  })

  it('el archivo que pide el celular: relativo, sin salir de docs/diseno/ y una maqueta', () => {
    for (const ok of ['pantallas/inicio.html', 'versiones/inicio/a.html', 'pantallas/Mi pantalla.htm'])
      expect(ARCHIVO_MAQUETA.test(ok)).toBe(true)
    for (const no of [
      '../a.html',
      'pantallas/../../a.html',
      '/a.html',
      'a.css',
      'C:/a.html',
      'a\\b.html',
      '',
    ])
      expect(ARCHIVO_MAQUETA.test(no)).toBe(false)
  })
})
