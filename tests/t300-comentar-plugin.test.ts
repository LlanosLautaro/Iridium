// Comentar un elemento de un plugin (T-300, D-387): el `R-n.md` nombra el plugin y el elemento, va al proyecto del plugin
// y no al de la app que lo muestra, y una página cualquiera no puede mandar un comentario a otro proyecto.
import { mkdir, mkdtemp, readdir, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { armarMensaje, citaComentario, leerMensaje } from '../src/compartido/mensaje-revision'
import { PedidoComentario } from '../src/compartido/revision'
import { Revision } from '../src/main/app/revision/recibir'
import { armarComentario, leerComentario } from '../src/main/core/revision/comentario'
import { ArchivoRevision } from '../src/main/infra/revision/datos'

const pedido = (mas: Record<string, unknown> = {}, ref: string | null = 'nodo-12') =>
  PedidoComentario.parse({
    id: 'abcdefgh-1',
    url: 'file:///C:/Programas/iridium/index.html',
    texto: 'este paso va antes',
    elemento: {
      etiqueta: 'div',
      texto: 'Cobrar · Beta',
      selector: 'div.nodo',
      rect: { x: 0, y: 0, w: 10, h: 10 },
      ...(ref ? { ref } : {}),
    },
    componentes: ['FilaDePlugin'],
    ventana: { ancho: 100, alto: 100 },
    creado: '2026-12-22T10:00:00.000Z',
    ...mas,
  })

describe('el archivo de un comentario sobre un plugin', () => {
  const base = {
    numero: 3,
    id: 'abcdefgh-1',
    texto: 'este paso va antes',
    archivo: null,
    componentes: [],
    url: 'iridium-plugin://pizarra/',
    elemento: { etiqueta: 'div', texto: 'Cobrar', selector: 'div.nodo', ref: 'nodo-12' },
    conCaptura: false,
    fecha: new Date(2026, 11, 22, 10, 0),
  }

  it('dice el plugin y el elemento, y se vuelve a leer', () => {
    const md = armarComentario({ ...base, plugin: 'pizarra' })
    expect(md).toContain('**Plugin:** `pizarra`')
    expect(md).toContain('**Elemento:** `div` · ref `nodo-12` · texto «Cobrar»')
    expect(leerComentario('R-3.md', md)).toMatchObject({ plugin: 'pizarra', maqueta: null, archivo: null })
  })

  it('sin plugin no lleva el campo, y uno que sale de la carpeta no se lee', () => {
    const md = armarComentario(base)
    expect(md).not.toContain('**Plugin:**')
    expect(leerComentario('R-3.md', md)?.plugin).toBeNull()
    const malo = md.replace('**Página:**', '**Plugin:** `../../otro`\n**Página:**')
    expect(leerComentario('R-3.md', malo)?.plugin).toBeNull()
  })

  it('el mensaje a la IA dice dónde corregirlo, y se reconoce al volver a leerlo', () => {
    const c = { codigo: 'R-3', texto: 'este paso va antes', archivo: null, pagina: null }
    const m = armarMensaje({ ...c, captura: 'R-3.png', plugin: 'pizarra', elemento: '`div` · ref `nodo-12`' })
    expect(m).toContain('Dónde: el plugin .iridium/plugins/pizarra/, elemento `div` · ref `nodo-12`')
    expect(leerMensaje(m)).toEqual({ codigo: 'R-3', texto: 'este paso va antes', archivo: null })
    const cita = citaComentario({
      ...c,
      conCaptura: false,
      maqueta: null,
      plugin: { carpeta: 'pizarra' },
      elemento: null,
    })
    expect(cita.texto).toContain('.iridium/plugins/pizarra/')
  })
})

describe('a qué proyecto va', () => {
  let base: string
  let r: Revision
  const APP = 'C:\\Programas\\iridium\\app.asar'
  const comentarios = (p: string) => readdir(join(base, p, 'docs', 'revision')).catch(() => [])
  const leer = (p: string) => readFile(join(base, p, 'docs', 'revision', 'R-1.md'), 'utf8')

  beforeEach(async () => {
    base = await mkdtemp(join(tmpdir(), 'iridium-t300-'))
    for (const p of ['Alfa', 'Beta']) await mkdir(join(base, p), { recursive: true })
    r = new Revision({
      proyectos: async () => ['Alfa', 'Beta'].map((nombre) => ({ nombre, ruta: join(base, nombre) })),
      datos: new ArchivoRevision(join(base, 'revision.json')),
      lineasDelPuerto: async () => [],
      app: APP,
    })
  })
  afterEach(() => rm(base, { recursive: true, force: true }))

  it('de su vista propia: al proyecto del plugin, sin componentes de Iridium ni nombres de otros proyectos', async () => {
    expect(await r.comentarioDePlugin(join(base, 'Alfa'), 'pizarra', pedido())).toMatchObject({
      tipo: 'guardado',
      codigo: 'R-1',
      proyecto: 'Alfa',
    })
    const md = await leer('Alfa')
    expect(md).toContain('**Plugin:** `pizarra`')
    expect(md).toContain('**Página:** iridium-plugin://pizarra/')
    expect(md).toContain('ref `nodo-12`')
    expect(md).not.toContain('FilaDePlugin')
    expect(md).not.toContain('Beta')
  })

  it('de un panel de piezas, que dibuja Iridium: al proyecto del plugin', async () => {
    const p = pedido({ carpeta: APP, plugin: { carpeta: 'pruebas', proyecto: 'Beta' } })
    expect(await r.comentario(p)).toMatchObject({ tipo: 'guardado', proyecto: 'Beta' })
    expect(await leer('Beta')).toContain('**Plugin:** `pruebas`')
  })

  it('una página que no es Iridium no elige el proyecto con esa marca', async () => {
    const plugin = { carpeta: 'pruebas', proyecto: 'Beta' }
    expect(await r.comentario(pedido({ plugin }))).toMatchObject({ tipo: 'sin-proyecto' })
    expect(await r.comentario(pedido({ plugin, carpeta: 'C:\\Otra\\app' }))).toMatchObject({
      tipo: 'sin-proyecto',
    })
    expect(await comentarios('Beta')).toEqual([])
  })

  it('un plugin de una carpeta que ya no está no guarda nada', async () => {
    expect(await r.comentarioDePlugin(join(base, 'Gamma'), 'pizarra', pedido())).toMatchObject({
      tipo: 'sin-proyecto',
    })
  })

  it('la carpeta del plugin no puede ser una ruta', () => {
    expect(() => pedido({ plugin: { carpeta: '../x', proyecto: 'Beta' } })).toThrow()
  })
})
