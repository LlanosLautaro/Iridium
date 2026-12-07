// T-219 (frente Ideas): editar un enlace para revisar desde su menú. Su título y lo que se escribió sobre él se
// cambian en `trabajo.md`; lo que sumó la IA y la vista previa guardada en su nota (T-215) quedan como estaban.
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  edicionDeEnlace,
  type IdeaVista,
  partesDeEnlace,
  tituloDeEnlace,
  tituloPropioDeEnlace,
} from '../src/compartido/ideas'
import { editarEnlace, ideasDeProyecto } from '../src/main/app/ideas'
import { cambiarCuerpo } from '../src/main/core/ideas'

const README = '# Documentación\n\n**Framework:** 2026-11-01\n'

const TRABAJO = `# Trabajo

## T-1 — tldraw/tldraw
Estado: nueva · Idea: enlace · Fecha: 2026-11-16 · Enlace: https://github.com/tldraw/tldraw
Evaluada el 2026-11-26: leerlo y proponer qué copiar es chico.
una pizarra para ver si copiamos ideas

## T-2 — Un modo foco
Estado: nueva · Idea: usuario · Fecha: 2026-11-14
`

const NOTA = '> [tldraw: una pizarra](https://github.com/tldraw/tldraw)\n> Dibujar en el navegador.\n'

const enlace = (o: Partial<IdeaVista> = {}): IdeaVista => ({
  codigo: 'T-1',
  titulo: 'tldraw/tldraw',
  de: 'enlace',
  estado: 'sin-evaluar',
  fecha: '2026-11-16',
  enlace: 'https://github.com/tldraw/tldraw',
  texto: '',
  conNota: false,
  ...o,
})

describe('las reglas', () => {
  it('lo escrito y lo de la IA, aunque la IA haya escrito antes', () => {
    expect(
      partesDeEnlace(
        'Evaluada el 2026-11-26: chico.\nuna pizarra\n\nY algo más.\nRevisado el 2026-11-27: listo.',
      ),
    ).toEqual({
      escrito: 'una pizarra\n\nY algo más.',
      deLaIa: 'Evaluada el 2026-11-26: chico.\nRevisado el 2026-11-27: listo.',
    })
    expect(partesDeEnlace('solo lo mío')).toEqual({ escrito: 'solo lo mío', deLaIa: '' })
  })

  it('el título que muestra: el propio, si no el del sitio, si no el de la dirección', () => {
    const vista = { titulo: 'tldraw: una pizarra', descripcion: null, imagen: null }
    expect(tituloDeEnlace(enlace())).toBe('tldraw/tldraw')
    expect(tituloDeEnlace(enlace({ vista }))).toBe('tldraw: una pizarra')
    expect(tituloPropioDeEnlace(enlace({ titulo: 'La pizarra', vista }))).toBe(true)
    expect(tituloDeEnlace(enlace({ titulo: 'La pizarra', vista }))).toBe('La pizarra')
  })

  it('al editar: la primera línea es el título; vacía o la del sitio, vuelve al automático', () => {
    const vista = { titulo: 'tldraw: una pizarra', descripcion: null, imagen: null }
    expect(edicionDeEnlace(enlace({ vista }), 'La pizarra\nPara copiar\nideas')).toEqual({
      titulo: 'La pizarra',
      descripcion: 'Para copiar\nideas',
    })
    expect(edicionDeEnlace(enlace({ vista }), 'tldraw: una pizarra\nnada')).toEqual({
      titulo: 'tldraw/tldraw',
      descripcion: 'nada',
    })
    expect(edicionDeEnlace(enlace({ titulo: 'La pizarra', vista }), '\nnada').titulo).toBe('tldraw/tldraw')
  })

  it('cambiar el cuerpo de un ítem no toca los demás y escribe los # como \\#', () => {
    const nuevo = cambiarCuerpo(TRABAJO, 'T-1', 'Otra cosa\n# no es un título')
    expect(nuevo).toBe(`# Trabajo

## T-1 — tldraw/tldraw
Estado: nueva · Idea: enlace · Fecha: 2026-11-16 · Enlace: https://github.com/tldraw/tldraw
Otra cosa
\\# no es un título

## T-2 — Un modo foco
Estado: nueva · Idea: usuario · Fecha: 2026-11-14
`)
    expect(cambiarCuerpo(TRABAJO, 'T-2', 'Al final')).toBe(`${TRABAJO.trimEnd()}\nAl final\n`)
    expect(cambiarCuerpo(TRABAJO, 'T-1', '')).toContain('Enlace: https://github.com/tldraw/tldraw\n\n## T-2')
    expect(cambiarCuerpo(TRABAJO, 'T-9', 'x')).toBeNull()
  })
})

describe('en el disco', () => {
  let carpeta: string
  beforeEach(async () => {
    carpeta = await mkdtemp(join(tmpdir(), 'iridium-t219-'))
    await mkdir(join(carpeta, 'docs', 'ideas'), { recursive: true })
    await writeFile(join(carpeta, 'docs', 'README.md'), README)
    await writeFile(join(carpeta, 'docs', 'trabajo.md'), TRABAJO)
    await writeFile(join(carpeta, 'docs', 'ideas', 'T-1.md'), NOTA)
  })
  afterEach(() => rm(carpeta, { recursive: true, force: true }))

  it('cambia el título y lo escrito; lo de la IA y la vista previa quedan', async () => {
    expect(await editarEnlace(carpeta, 'T-1', 'La pizarra', 'Para copiar el zoom')).toEqual({
      tipo: 'ok',
      codigo: 'T-1',
    })
    const trabajo = await readFile(join(carpeta, 'docs', 'trabajo.md'), 'utf8')
    expect(trabajo).toContain(`## T-1 — La pizarra
Estado: nueva · Idea: enlace · Fecha: 2026-11-16 · Enlace: https://github.com/tldraw/tldraw
Para copiar el zoom

Evaluada el 2026-11-26: leerlo y proponer qué copiar es chico.

## T-2 — Un modo foco`)
    expect(await readFile(join(carpeta, 'docs', 'ideas', 'T-1.md'), 'utf8')).toBe(NOTA)
    const r = await ideasDeProyecto(carpeta)
    const i = r.tipo === 'ok' ? r.ideas.find((x) => x.codigo === 'T-1') : undefined
    expect(i?.titulo).toBe('La pizarra')
    expect(i?.vista?.titulo).toBe('tldraw: una pizarra')
    expect(i && tituloDeEnlace(i)).toBe('La pizarra')
  })

  it('sin nada escrito, queda solo lo de la IA', async () => {
    await editarEnlace(carpeta, 'T-1', 'tldraw/tldraw', '')
    const trabajo = await readFile(join(carpeta, 'docs', 'trabajo.md'), 'utf8')
    expect(trabajo).toContain(
      'Enlace: https://github.com/tldraw/tldraw\nEvaluada el 2026-11-26: leerlo y proponer qué copiar es chico.\n\n## T-2',
    )
  })

  it('una idea no se edita como enlace, y sin título no se guarda', async () => {
    expect((await editarEnlace(carpeta, 'T-2', 'Otro', '')).tipo).toBe('error')
    expect((await editarEnlace(carpeta, 'T-1', '  ', '')).tipo).toBe('error')
    expect(await readFile(join(carpeta, 'docs', 'trabajo.md'), 'utf8')).toBe(TRABAJO)
  })
})
