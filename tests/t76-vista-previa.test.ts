// T-76: la vista previa de un enlace pegado en una idea. El formato en la nota (ida y vuelta), leer la página del sitio,
// a qué direcciones se puede pedir, bajar la página y la imagen con un `fetch` de prueba, y el caso de uso en el disco
// (la imagen queda con la idea; sin vista previa no se escribe nada).
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { escribirNotas, leerNotas } from '../src/compartido/notas'
import { anotarIdea, ideasDeProyecto } from '../src/main/app/ideas'
import { imagenesDe } from '../src/main/app/notas'
import {
  imagenParaGuardar,
  type ParaLaVista,
  vistaDeEnlaceAnotado,
  vistaDeEnlaceIdea,
} from '../src/main/app/vista-previa'
import { notaConOtroCodigo } from '../src/main/core/ideas'
import { codificacionDe, leerVistaPrevia, sePuedePedir, sinEntidades } from '../src/main/core/vista-previa'
import type { Imagenes } from '../src/main/infra/fotos'
import { LARGO_IMAGEN, type Pedir, traerImagen, traerPagina } from '../src/main/infra/vista-previa'

describe('la vista previa en la nota', () => {
  const NOTA = [
    'Algo para mirar:',
    '',
    '> [tldraw: una pizarra infinita](https://github.com/tldraw/tldraw)',
    '> Una pizarra para dibujar en el navegador.',
    '> ![](T-5/2026-12-06-1.jpg)',
    '',
    'Y después sigo escribiendo.',
    '',
  ].join('\n')

  it('se lee como una vista, entre los párrafos, y se escribe igual', () => {
    const bloques = leerNotas(NOTA)
    expect(bloques.map((b) => b.tipo)).toEqual(['parrafo', 'vista', 'parrafo'])
    expect(bloques[1]).toEqual({
      tipo: 'vista',
      url: 'https://github.com/tldraw/tldraw',
      titulo: 'tldraw: una pizarra infinita',
      descripcion: 'Una pizarra para dibujar en el navegador.',
      imagen: 'T-5/2026-12-06-1.jpg',
    })
    expect(escribirNotas(bloques)).toBe(NOTA)
  })

  it('sin imagen ni descripción, es el título solo', () => {
    const texto = '> [Un sitio](https://ejemplo.com/)\n'
    expect(leerNotas(texto)).toEqual([
      { tipo: 'vista', url: 'https://ejemplo.com/', titulo: 'Un sitio', descripcion: null, imagen: null },
    ])
    expect(escribirNotas(leerNotas(texto))).toBe(texto)
  })

  it('el título con corchetes y la descripción con saltos no rompen el formato', () => {
    const texto = escribirNotas([
      {
        tipo: 'vista',
        url: 'https://ejemplo.com/a',
        titulo: '[Beta] Una herramienta',
        descripcion: 'Primera línea\nsegunda   línea',
        imagen: null,
      },
    ])
    expect(texto).toBe('> [(Beta) Una herramienta](https://ejemplo.com/a)\n> Primera línea segunda línea\n')
    expect(leerNotas(texto)[0]).toMatchObject({
      titulo: '(Beta) Una herramienta',
      descripcion: 'Primera línea segunda línea',
    })
  })

  it('una descripción que empieza como una imagen sigue siendo la descripción', () => {
    const v = {
      tipo: 'vista' as const,
      url: 'https://e.com',
      titulo: 'T',
      descripcion: '![](x.png) raro',
      imagen: null,
    }
    expect(leerNotas(escribirNotas([v]))).toEqual([v])
  })

  it('una cita cualquiera, o un enlace citado en medio de un párrafo, sigue siendo texto', () => {
    expect(leerNotas('> Una frase citada\n')[0]?.tipo).toBe('parrafo')
    expect(leerNotas('Antes\n> [Un sitio](https://e.com)\n').map((b) => b.tipo)).toEqual(['parrafo'])
  })

  it('una línea sin `>` después de la vista empieza un párrafo', () => {
    const bloques = leerNotas('> [Un sitio](https://e.com)\nSigo acá\n> esto no es de la vista\n')
    expect(bloques.map((b) => b.tipo)).toEqual(['vista', 'parrafo'])
    expect(bloques[0]).toMatchObject({ descripcion: null })
  })

  it('su imagen se lee con la nota y cambia de número al mover la idea', async () => {
    const carpeta = await mkdtemp(join(tmpdir(), 'iridium-t76-'))
    try {
      await mkdir(join(carpeta, 'T-5'))
      await writeFile(join(carpeta, 'T-5', '2026-12-06-1.jpg'), Buffer.from([1, 2, 3]))
      const imagenes = await imagenesDe(carpeta, NOTA, () => true)
      expect(Object.keys(imagenes)).toEqual(['T-5/2026-12-06-1.jpg'])
      expect(imagenes['T-5/2026-12-06-1.jpg']).toMatch(/^data:image\/jpeg;base64,/)
    } finally {
      await rm(carpeta, { recursive: true, force: true })
    }
    expect(notaConOtroCodigo(NOTA, 'T-5', 'T-9')).toContain('> ![](T-9/2026-12-06-1.jpg)')
  })
})

describe('leer la página del sitio', () => {
  it('toma lo de Open Graph, con la imagen resuelta contra la página', () => {
    const html = `<html><head>
      <title>El título de la pestaña</title>
      <meta property="og:title" content="Rock &amp; Roll &#8212; el sitio">
      <meta content='Una descripción &quot;corta&quot;.' property='og:description'>
      <meta property="og:image" content="/img/vista.png">
      </head><body><meta property="og:title" content="la segunda no cuenta"></body></html>`
    expect(leerVistaPrevia(html, 'https://ejemplo.com/notas/uno')).toEqual({
      titulo: 'Rock & Roll — el sitio',
      descripcion: 'Una descripción "corta".',
      imagen: 'https://ejemplo.com/img/vista.png',
    })
  })

  it('sin Open Graph, lo de Twitter y después el título y la descripción de siempre', () => {
    const html = `<head><title>  Mi
      página </title><meta name="description" content="La de siempre"><meta name="twitter:image" content="https://cdn.e.com/a.jpg"></head>`
    expect(leerVistaPrevia(html, 'https://e.com')).toEqual({
      titulo: 'Mi página',
      descripcion: 'La de siempre',
      imagen: 'https://cdn.e.com/a.jpg',
    })
  })

  it('una imagen que no es de internet no va, y lo largo se corta', () => {
    const largo = 'a'.repeat(400)
    const v = leerVistaPrevia(
      `<head><meta property="og:image" content="javascript:alert(1)"><meta property="og:description" content="${largo}"></head>`,
      'https://e.com',
    )
    expect(v.imagen).toBeNull()
    expect(v.descripcion?.length).toBe(300)
    expect(v.descripcion?.endsWith('…')).toBe(true)
  })

  it('una página sin nada da todo vacío', () => {
    expect(leerVistaPrevia('<html><body>hola</body></html>', 'https://e.com')).toEqual({
      titulo: null,
      descripcion: null,
      imagen: null,
    })
  })

  it('las entidades y la codificación', () => {
    expect(sinEntidades('&lt;b&gt; &#x27;a&#39; &hellip; &raro;')).toBe("<b> 'a' … &raro;")
    expect(codificacionDe('text/html; charset=ISO-8859-1', '')).toBe('iso-8859-1')
    expect(codificacionDe('text/html', '<meta charset="windows-1252">')).toBe('windows-1252')
    expect(codificacionDe(null, '<html>')).toBe('utf-8')
  })
})

describe('a qué direcciones se puede pedir', () => {
  it.each([
    'https://github.com/tldraw/tldraw',
    'http://ejemplo.com.ar/a?b=1',
    'https://8.8.8.8/',
    'https://[2606:4700::1111]/',
  ])('sí: %s', (url) => expect(sePuedePedir(url)).toBe(true))

  it.each([
    'http://localhost:47321/',
    'http://127.0.0.1/',
    'http://10.0.0.5/',
    'http://192.168.1.1/',
    'http://172.20.0.1/',
    'http://169.254.169.254/latest',
    'http://100.101.102.103/',
    'http://[::1]/',
    'http://[fe80::1]/',
    'http://2130706433/',
    'http://impresora.local/',
    'file:///C:/Windows/win.ini',
    'https://usuario:clave@e.com/',
    'no es una dirección',
  ])('no: %s', (url) => expect(sePuedePedir(url)).toBe(false))
})

/** Un `fetch` de prueba: cada dirección con su respuesta; anota lo que se pidió. */
function sitios(mapa: Record<string, () => Response>): { pedir: Pedir; pedidos: string[] } {
  const pedidos: string[] = []
  return {
    pedidos,
    pedir: async (url) => {
      pedidos.push(url)
      const r = mapa[url]
      if (!r) throw new Error(`sin conexión a ${url}`)
      return r()
    },
  }
}
const html =
  (cuerpo: string, tipo = 'text/html; charset=utf-8') =>
  () =>
    new Response(cuerpo, { headers: { 'content-type': tipo } })

describe('bajar la página y la imagen', () => {
  it('sigue las redirecciones y dice dónde terminó', async () => {
    const { pedir, pedidos } = sitios({
      'https://corto.ly/x': () =>
        new Response(null, { status: 301, headers: { location: 'https://e.com/largo' } }),
      'https://e.com/largo': html('<title>Hola</title>'),
    })
    expect(await traerPagina('https://corto.ly/x', pedir)).toEqual({
      html: '<title>Hola</title>',
      url: 'https://e.com/largo',
    })
    expect(pedidos).toEqual(['https://corto.ly/x', 'https://e.com/largo'])
  })

  it('no sigue una redirección a la PC', async () => {
    const { pedir, pedidos } = sitios({
      'https://e.com/': () =>
        new Response(null, { status: 302, headers: { location: 'http://127.0.0.1:47321/' } }),
    })
    await expect(traerPagina('https://e.com/', pedir)).rejects.toThrow('no es de un sitio de internet')
    expect(pedidos).toEqual(['https://e.com/'])
  })

  it('lee la página en su codificación', async () => {
    const latin1 = Buffer.from('<title>Canción</title>', 'latin1')
    const { pedir } = sitios({
      'https://e.com/': () =>
        new Response(latin1, { headers: { 'content-type': 'text/html; charset=iso-8859-1' } }),
    })
    expect((await traerPagina('https://e.com/', pedir)).html).toBe('<title>Canción</title>')
  })

  it('lo que no es una página, o un error del sitio, no trae nada', async () => {
    const { pedir } = sitios({
      'https://e.com/a.zip': html('PK', 'application/zip'),
      'https://e.com/no': () => new Response('no', { status: 404 }),
    })
    await expect(traerPagina('https://e.com/a.zip', pedir)).rejects.toThrow('no es una página')
    await expect(traerPagina('https://e.com/no', pedir)).rejects.toThrow('404')
  })

  it('la imagen: solo una imagen y no más pesada que el límite', async () => {
    const { pedir } = sitios({
      'https://e.com/a.png': () =>
        new Response(Buffer.from([1, 2]), { headers: { 'content-type': 'image/png' } }),
      'https://e.com/b.png': () =>
        new Response(Buffer.alloc(LARGO_IMAGEN + 10), { headers: { 'content-type': 'image/png' } }),
      'https://e.com/c': html('<html>'),
    })
    expect(await traerImagen('https://e.com/a.png', pedir)).toEqual({
      bytes: Buffer.from([1, 2]),
      mime: 'image/png',
    })
    await expect(traerImagen('https://e.com/b.png', pedir)).rejects.toThrow('pesa demasiado')
    await expect(traerImagen('https://e.com/c', pedir)).rejects.toThrow('no es una imagen')
  })
})

describe('la imagen como se guarda', () => {
  const achica: Imagenes = { achicar: (_b, lado, formato) => Buffer.from(`${formato}-${lado}`) }
  const noPuede: Imagenes = { achicar: () => null }

  it('achicada: una PNG sigue PNG (por la transparencia); lo demás, JPEG', () => {
    expect(imagenParaGuardar(Buffer.from([1]), 'image/png', achica)).toEqual({
      mime: 'image/png',
      bytes: Buffer.from('png-640'),
    })
    expect(imagenParaGuardar(Buffer.from([1]), 'image/jpeg', achica)?.mime).toBe('image/jpeg')
  })

  it('una WebP chica que no se puede achicar va tal cual; una SVG o una grande, no', () => {
    expect(imagenParaGuardar(Buffer.from([1]), 'image/webp', noPuede)?.mime).toBe('image/webp')
    expect(imagenParaGuardar(Buffer.from([1]), 'image/svg+xml', noPuede)).toBeNull()
    expect(imagenParaGuardar(Buffer.alloc(2 * 1024 * 1024), 'image/webp', noPuede)).toBeNull()
  })
})

describe('el caso de uso, en el disco', () => {
  const TRABAJO = `# Trabajo

## T-1 — Una pizarra
Estado: nueva · Idea: usuario · Fecha: 2026-12-06

## T-2 — Algo de la IA
Estado: nueva · Idea: IA · Fecha: 2026-12-06
`
  let carpeta: string
  const imagenes: Imagenes = { achicar: () => Buffer.from('jpeg-chica') }
  const con = (pagina: string | null, imagen = true): ParaLaVista => ({
    pagina: async (url) => {
      if (pagina === null) throw new Error('sin internet')
      return { html: pagina, url }
    },
    imagen: async () => {
      if (!imagen) throw new Error('no responde')
      return { bytes: Buffer.from([9, 9]), mime: 'image/jpeg' }
    },
    imagenes,
  })
  const OG =
    '<head><meta property="og:title" content="tldraw"><meta property="og:description" content="Una pizarra"><meta property="og:image" content="https://e.com/v.jpg"></head>'

  beforeEach(async () => {
    carpeta = await mkdtemp(join(tmpdir(), 'iridium-t76-'))
    await mkdir(join(carpeta, 'docs'))
    await writeFile(join(carpeta, 'docs', 'README.md'), '# Documentación\n\n**Framework:** 2026-11-01\n')
    await writeFile(join(carpeta, 'docs', 'trabajo.md'), TRABAJO)
  })
  afterEach(async () => {
    await rm(carpeta, { recursive: true, force: true })
  })
  const enIdeas = () => readdir(join(carpeta, 'docs', 'ideas', 'T-1')).catch(() => [])

  it('guarda la imagen con la idea y devuelve la tarjeta', async () => {
    const r = await vistaDeEnlaceIdea(carpeta, 'T-1', 'https://www.tldraw.com/', con(OG))
    expect(r.tipo).toBe('ok')
    if (r.tipo !== 'ok') return
    expect(r.vista).toMatchObject({
      url: 'https://www.tldraw.com/',
      titulo: 'tldraw',
      descripcion: 'Una pizarra',
    })
    expect(r.vista.imagen).toMatch(/^T-1\/\d{4}-\d{2}-\d{2}-1\.jpg$/)
    expect(r.imagenUrl).toBe(`data:image/jpeg;base64,${Buffer.from('jpeg-chica').toString('base64')}`)
    expect(await enIdeas()).toHaveLength(1)
  })

  it('sin la imagen, la tarjeta va con el título; sin título, con el sitio', async () => {
    const sinImagen = await vistaDeEnlaceIdea(carpeta, 'T-1', 'https://e.com/', con(OG, false))
    expect(sinImagen).toMatchObject({
      tipo: 'ok',
      vista: { titulo: 'tldraw', imagen: null },
      imagenUrl: null,
    })
    const soloImagen = await vistaDeEnlaceIdea(
      carpeta,
      'T-1',
      'https://www.e.com/x',
      con('<head><meta property="og:image" content="https://e.com/v.jpg"></head>'),
    )
    expect(soloImagen).toMatchObject({ tipo: 'ok', vista: { titulo: 'e.com' } })
  })

  it('un sitio sin vista previa, o sin internet, no escribe nada', async () => {
    expect(await vistaDeEnlaceIdea(carpeta, 'T-1', 'https://e.com/', con('<body>nada</body>'))).toEqual({
      tipo: 'nada',
      motivo: 'el sitio no tiene vista previa',
    })
    expect(await vistaDeEnlaceIdea(carpeta, 'T-1', 'https://e.com/', con(null))).toEqual({
      tipo: 'nada',
      motivo: 'sin internet',
    })
    expect(await enIdeas()).toEqual([])
  })

  // T-215: un enlace para revisar trae su vista previa al anotarlo, guardada en su nota, y su renglón la muestra.
  it('un enlace anotado guarda su tarjeta en la nota y la lista la trae con la imagen', async () => {
    const a = await anotarIdea(carpeta, 'https://github.com/tldraw/tldraw')
    expect(a.tipo).toBe('ok')
    if (a.tipo !== 'ok') return
    const r = await vistaDeEnlaceAnotado(carpeta, a.codigo, con(OG))
    expect(r).toMatchObject({
      tipo: 'ok',
      vista: { titulo: 'tldraw', url: 'https://github.com/tldraw/tldraw' },
    })
    const nota = await readFile(join(carpeta, 'docs', 'ideas', `${a.codigo}.md`), 'utf8')
    expect(
      nota.startsWith(`> [tldraw](https://github.com/tldraw/tldraw)\n> Una pizarra\n> ![](${a.codigo}/`),
    ).toBe(true)
    const l = await ideasDeProyecto(carpeta)
    expect(l.tipo).toBe('ok')
    if (l.tipo !== 'ok') return
    const enlace = l.ideas.find((i) => i.codigo === a.codigo)
    expect(enlace?.vista).toEqual({
      titulo: 'tldraw',
      descripcion: 'Una pizarra',
      imagen: `data:image/jpeg;base64,${Buffer.from('jpeg-chica').toString('base64')}`,
    })
    // El título del renglón en trabajo.md no cambia: lo que lee la IA es el de siempre, con la tarjeta en la nota.
    expect(enlace?.titulo).toBe('tldraw/tldraw')
    // Una vez: con la nota ya escrita no se vuelve a pedir.
    expect(await vistaDeEnlaceAnotado(carpeta, a.codigo, con(OG))).toMatchObject({ tipo: 'nada' })
  })

  it('un enlace sin vista previa queda sin nota, y una idea no la pide', async () => {
    const a = await anotarIdea(carpeta, 'https://e.com/')
    if (a.tipo !== 'ok') throw new Error(a.mensaje)
    expect(await vistaDeEnlaceAnotado(carpeta, a.codigo, con('<body>nada</body>'))).toMatchObject({
      tipo: 'nada',
    })
    expect(await readdir(join(carpeta, 'docs', 'ideas')).catch(() => [])).toEqual([])
    const l = await ideasDeProyecto(carpeta)
    expect(l.tipo === 'ok' && l.ideas.find((i) => i.codigo === a.codigo)?.vista).toBeUndefined()
    expect(await vistaDeEnlaceAnotado(carpeta, 'T-1', con(OG))).toMatchObject({ tipo: 'nada' })
    expect(await enIdeas()).toEqual([])
  })

  it('en una idea de la IA no se guarda la imagen', async () => {
    const r = await vistaDeEnlaceIdea(carpeta, 'T-2', 'https://e.com/', con(OG))
    expect(r.tipo).toBe('nada')
    expect(await readdir(join(carpeta, 'docs', 'ideas', 'T-2')).catch(() => [])).toEqual([])
  })
})
