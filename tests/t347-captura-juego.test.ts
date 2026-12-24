// T-347 (D-413): en un juego, la captura del motor en Diseño. Cuál es de cada pantalla, cuándo manda, el punto, el
// control, la cita en una pregunta, el celular y la página que la dibuja. En una app nada cambia.
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { capturasDe, diaCorto, esCaptura, loQueSeVe, paginaDe } from '../src/compartido/captura-juego'
import type { MaquetaVista, VistaDiseno } from '../src/compartido/diseno'
import { armarMensaje } from '../src/compartido/mensaje-revision'
import { disenoCelular, maquetaDeArchivo } from '../src/main/app/celular'
import { marcarVista, vistaDiseno } from '../src/main/app/diseno'
import { maquetasCitadas, nombreDeMaqueta } from '../src/main/core/citado'
import { reglaDiseno } from '../src/main/core/control/diseno'
import type { ArchivosControl } from '../src/main/core/control/tipos'
import { leerArchivosDiseno } from '../src/main/infra/diseno/archivos'
import { claveDe } from '../src/main/infra/diseno/capturas'
import { MaquetasAbiertas } from '../src/main/infra/diseno/protocolo'
import type { ArchivoVistos } from '../src/main/infra/diseno/vistos'

let base: string
let proyecto: string
const en = (...p: string[]) => join(proyecto, 'docs', 'diseno', ...p)

/** Lo visto, en memoria. */
function vistos() {
  let m: Map<string, string> | null = null
  return {
    de: async () => m,
    marcar: async (_: string, h: Record<string, string>) => {
      m = new Map([...(m ?? []), ...Object.entries(h)])
    },
  } as unknown as ArchivoVistos
}

const poner = async (tipo: string | null, filas = '') => {
  await writeFile(
    join(proyecto, '.proyecto.json'),
    JSON.stringify({ version: 1, estado: 'en-desarrollo', ...(tipo ? { tipo } : {}) }),
  )
  if (filas)
    await writeFile(en('README.md'), `${(await readFile(en('README.md'), 'utf8')).trimEnd()}\n${filas}`)
}
const captura = async (nombre: string, texto = 'imagen') => {
  await cp(join(__dirname, 'muestras', 'diseno', 'docs', 'diseno', 'tokens.css'), en('app-hoy', nombre))
  await writeFile(en('app-hoy', nombre), texto)
}
const ver = async (v = vistos()) => {
  const r = await vistaDiseno(proyecto, 'maqueta://abc/', v)
  if (r.tipo !== 'diseno') throw new Error('sin diseño')
  return r
}
const una = (v: VistaDiseno, archivo: string): MaquetaVista => {
  const m =
    v.tipo === 'diseno' ? v.grupos.flatMap((g) => g.maquetas).find((x) => x.archivo === archivo) : undefined
  if (!m) throw new Error(`no está ${archivo}`)
  return m
}

beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-t347-'))
  proyecto = join(base, 'Alfa')
  await cp(join(__dirname, 'muestras', 'diseno'), proyecto, { recursive: true })
})
afterEach(() => rm(base, { recursive: true, force: true, maxRetries: 5 }))

describe('cuál es la captura de una pantalla', () => {
  it('la que lleva su nombre en app-hoy/, sin mirar mayúsculas', () => {
    expect(esCaptura('app-hoy/menu.jpg')).toBe(true)
    for (const no of [
      'app-hoy/x/menu.jpg',
      'pantallas/menu.jpg',
      'app-hoy/menu.txt',
      'app-hoy/menu.jpg.html',
    ])
      expect(esCaptura(no)).toBe(false)
    expect(capturasDe('pantallas/menu.html', ['app-hoy/Menu.JPG', 'app-hoy/menu-viejo.jpg'])).toEqual([
      'app-hoy/Menu.JPG',
    ])
    expect(diaCorto('2026-12-04')).toBe('4 dic')
  })
})

describe('Diseño de un juego', () => {
  it('con fecha en «En la app» manda la captura; sin fecha, la maqueta', async () => {
    await poner('juego')
    await captura('lista.jpg')
    await captura('nota.png')
    const v = await ver()
    const lista = una(v, 'pantallas/lista.html')
    expect(lista.captura).toEqual({ archivo: 'app-hoy/lista.jpg', fecha: '2026-11-08', aprobada: true })
    expect(loQueSeVe(lista)).toBe('app-hoy/lista.jpg')
    expect(lista.pendiente).toBe(false)
    const nota = una(v, 'pantallas/nota.html')
    expect(nota.captura).toMatchObject({ archivo: 'app-hoy/nota.png', aprobada: false })
    expect(nota.captura?.fecha).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(loQueSeVe(nota)).toBe('pantallas/nota.html')
    expect(una(v, 'pantallas/ajustes.html').captura).toBeNull()
  })
  it('una pantalla puede ser solo su captura; si no está, lo dice', async () => {
    await poner('juego', '| Mapa | Notas | app-hoy/mapa.jpg | — |\n| Fin | Notas | app-hoy/fin.jpg | — |\n')
    await captura('mapa.jpg')
    const v = await ver()
    expect(una(v, 'app-hoy/mapa.jpg')).toMatchObject({ rota: null, captura: { aprobada: false } })
    expect(una(v, 'app-hoy/fin.jpg')).toMatchObject({ rota: 'Falta app-hoy/fin.jpg', captura: null })
  })
  it('una captura nueva lleva el punto, y mirarla lo saca', async () => {
    await poner('juego')
    await captura('lista.jpg')
    const v = vistos()
    expect(una(await ver(v), 'pantallas/lista.html').cambiada).toBe(false)
    await captura('lista.jpg', 'otra imagen, más larga')
    expect(una(await ver(v), 'pantallas/lista.html').cambiada).toBe(true)
    await marcarVista(proyecto, 'app-hoy/lista.jpg', v)
    expect(una(await ver(v), 'pantallas/lista.html').cambiada).toBe(false)
  })
  it('en una app con los mismos archivos nada cambia', async () => {
    await poner(null)
    const antes = una(await ver(), 'pantallas/lista.html')
    await captura('lista.jpg')
    const m = una(await ver(), 'pantallas/lista.html')
    expect(m).toEqual(antes)
    expect('captura' in m).toBe(false)
    expect(loQueSeVe(m)).toBe('pantallas/lista.html')
  })
})

describe('el control', () => {
  const avisos = async () => {
    const a = {
      ficha: await readFile(join(proyecto, '.proyecto.json'), 'utf8'),
      diseno: await leerArchivosDiseno(proyecto),
    } as unknown as ArchivosControl
    return reglaDiseno(a)
      .map((x) => x.texto)
      .filter((t) => t.includes('app-hoy'))
  }
  it('en un juego acepta la captura y marca la suelta y la repetida', async () => {
    await poner('juego', '| Mapa | Notas | app-hoy/mapa.jpg | — |\n')
    await captura('mapa.jpg')
    await captura('lista.jpg')
    expect(await avisos()).toEqual([])
    await captura('lista.png')
    await captura('suelta.jpg')
    const r = await avisos()
    expect(r).toHaveLength(2)
    expect(r.join('\n')).toContain('la captura `app-hoy/suelta.jpg` no tiene pantalla')
    expect(r.join('\n')).toContain('`pantallas/lista.html` tiene más de una captura')
  })
  it('en una app, una captura en la tabla está mal y las de app-hoy/ no se miran', async () => {
    await poner(null, '| Mapa | Notas | app-hoy/mapa.jpg | — |\n')
    await captura('mapa.jpg')
    await captura('suelta.jpg')
    expect(await avisos()).toEqual([
      '«app-hoy/mapa.jpg» va dentro de `pantallas/` (relativo a `docs/diseno/`)',
    ])
  })
})

describe('donde más se ve', () => {
  it('una pregunta que la cita la muestra con el nombre de su pantalla', () => {
    const texto = 'El menú (`diseno/app-hoy/menu.jpg`) contra `docs/diseno/pantallas/menu.html`.'
    expect(maquetasCitadas([texto])).toEqual(['app-hoy/menu.jpg', 'pantallas/menu.html'])
    const nombres = new Map([['pantallas/menu.html', 'Menú']])
    expect(nombreDeMaqueta('app-hoy/menu.jpg', nombres)).toBe('Menú · en el juego')
    expect(nombreDeMaqueta('app-hoy/mapa.jpg', nombres)).toBe('mapa')
  })
  it('en el celular se dibuja la que manda, y la citada por su nombre', async () => {
    await poner('juego')
    await captura('lista.jpg')
    await captura('nota.jpg')
    const v = await ver()
    expect(disenoCelular(v).tipo).toBe('diseno')
    expect(maquetaDeArchivo(v, 'pantallas/lista.html')?.archivo).toBe('app-hoy/lista.jpg.html')
    expect(maquetaDeArchivo(v, 'pantallas/nota.html')?.archivo).toBe('pantallas/nota.html')
    expect(maquetaDeArchivo(v, 'app-hoy/nota.jpg')?.archivo).toBe('app-hoy/nota.jpg.html')
  })
  it('se dibuja con una página propia, sin red y solo si la imagen está', async () => {
    await captura('menú 1.jpg')
    const m = new MaquetasAbiertas()
    const id = m.abrir(proyecto)
    const url = `maqueta://${id}/${paginaDe('app-hoy/menú 1.jpg')}`
    expect(claveDe(url, 'abc')).not.toBeNull()
    const r = await m.responder(url)
    expect(r.status).toBe(200)
    expect(r.headers.get('content-security-policy')).toContain("default-src 'none'")
    expect(await r.text()).toContain('src="men%C3%BA%201.jpg"')
    expect((await m.responder(`maqueta://${id}/app-hoy/nada.jpg.html`)).status).toBe(404)
    expect((await m.responder(`maqueta://${id}/pantallas/nada.jpg.html`)).status).toBe(404)
  })
  it('un comentario sobre una captura pide corregir el juego, no la imagen', () => {
    const msj = (maqueta: string) =>
      armarMensaje({ codigo: 'R-1', texto: 'x', maqueta } as unknown as Parameters<typeof armarMensaje>[0])
    expect(msj('docs/diseno/app-hoy/menu.jpg')).toContain('corrige la pantalla en el juego')
    expect(msj('docs/diseno/pantallas/menu.html')).toContain('corrígela ahí, no en el código')
  })
})
