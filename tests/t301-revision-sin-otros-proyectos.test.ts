// T-301 (D-082, D-381): un comentario de la Revisión no guarda los nombres de los otros proyectos del usuario. El texto de la
// pantalla de Iridium los muestra (la barra de proyectos, la Bandeja) y la línea «Elemento» los copiaba al repo.
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, test } from 'vitest'
import type { PedidoComentario } from '../src/compartido/revision'
import { Revision } from '../src/main/app/revision/recibir'
import {
  comentarioSinOtrosProyectos,
  nombresDeOtros,
  nombresQueNoUsa,
  sinCarpetaDeProyectos,
  sinOtrosProyectos,
} from '../src/main/core/revision/comentario'
import { ArchivoRevision } from '../src/main/infra/revision/datos'

describe('sinOtrosProyectos', () => {
  test('cambia los nombres por «un proyecto», como palabra entera y sin mayúsculas', () => {
    expect(sinOtrosProyectos('Último arranque: Beta, hoy a las 08:14', ['Beta'])).toBe(
      'Último arranque: un proyecto, hoy a las 08:14',
    )
    expect(sinOtrosProyectos('¿Qué le falta a BETA?', ['Beta'])).toBe('¿Qué le falta a un proyecto?')
    expect(sinOtrosProyectos('Betacaroteno y alfabeto', ['Beta', 'Alfa'])).toBe('Betacaroteno y alfabeto')
  })

  test('el nombre más largo va primero y los de menos de tres letras no se tocan', () => {
    expect(sinOtrosProyectos('Gamma Delta y Gamma', ['Gamma', 'Gamma Delta'])).toBe(
      'un proyecto y un proyecto',
    )
    expect(sinOtrosProyectos('Ir a la app', ['Ir'])).toBe('Ir a la app')
  })

  test('nombres con signos (paréntesis, puntos) no rompen la búsqueda', () => {
    expect(sinOtrosProyectos('abrir Alfa (v2).app ahora', ['Alfa (v2).app'])).toBe('abrir un proyecto ahora')
  })

  test('sinCarpetaDeProyectos: la carpeta de proyectos se va, con barras de cualquier lado', () => {
    const carpeta = 'D:\\Datos\\Mis Proyectos'
    expect(sinCarpetaDeProyectos('cd "D:/Datos/Mis Proyectos/Alfa"; git', carpeta)).toBe('cd "…/Alfa"; git')
    expect(sinCarpetaDeProyectos('en d:\\datos\\mis proyectos\\Beta\\src', carpeta)).toBe('en …\\Beta\\src')
    expect(sinCarpetaDeProyectos('D:/Datos/Mis Proyectos2/x', carpeta)).toBe('D:/Datos/Mis Proyectos2/x')
  })

  test('en un selector se respetan las mayúsculas: una clase no es un proyecto', () => {
    expect(sinOtrosProyectos('section.notas > h2', ['Notas'], true)).toBe('section.notas > h2')
    expect(sinOtrosProyectos('button[title="Notas"]', ['Notas'], true)).toBe('button[title="un proyecto"]')
  })

  test('nombresQueNoUsa: un nombre que el proyecto ya escribe en sus documentos es una palabra suya', () => {
    expect(nombresQueNoUsa(['Notas', 'Beta'], '## Notas\nLa sección Notas guarda lo escrito.')).toEqual([
      'Beta',
    ])
  })

  test('nombresDeOtros: carpeta y ficha de los demás, sin los del que recibe', () => {
    const todos = [
      { nombre: 'Centro', ruta: 'D:/p/Centro', visible: 'Iridio' },
      { nombre: 'Beta', ruta: 'D:/p/Beta', visible: null },
      { nombre: 'carpeta-gamma', ruta: 'D:/p/carpeta-gamma', visible: 'Gamma' },
    ]
    expect(nombresDeOtros(todos[0] as (typeof todos)[0], todos)).toEqual(['Beta', 'carpeta-gamma', 'Gamma'])
  })

  test('sobre un R-n.md escrito: solo la línea Elemento cambia, lo que escribió el usuario queda', () => {
    const md = [
      '# R-5 — en Beta el botón no se ve',
      '',
      '**Estado:** abierto',
      '**Elemento:** `button` · texto «Beta» · selector `div.proy > button`',
      '',
      '## Comentario',
      'en Beta el botón no se ve',
    ].join('\n')
    const limpio = comentarioSinOtrosProyectos(md, { nombres: ['Beta'] })
    expect(limpio).toContain('**Elemento:** `button` · texto «un proyecto» · selector `div.proy > button`')
    expect(limpio).toContain('# R-5 — en Beta el botón no se ve')
    expect(limpio).toContain('## Comentario\nen Beta el botón no se ve')
  })
})

describe('al recibir un comentario', () => {
  let raiz: string
  let datos: string

  beforeEach(async () => {
    raiz = await mkdtemp(join(tmpdir(), 'iridium-t301-'))
    datos = await mkdtemp(join(tmpdir(), 'iridium-t301-datos-'))
    await mkdir(join(raiz, 'Alfa'), { recursive: true })
    await mkdir(join(raiz, 'Beta'), { recursive: true })
    await writeFile(join(raiz, 'Alfa', 'x.txt'), '')
  })

  afterEach(async () => {
    await rm(raiz, { recursive: true, force: true })
    await rm(datos, { recursive: true, force: true })
  })

  const pedido = (texto: string): PedidoComentario => ({
    id: 'id-t301',
    url: 'http://localhost:5199/',
    texto: 'esto se ve mal',
    elemento: {
      etiqueta: 'div',
      texto,
      selector: 'div.barra > button[title="Proyecto Gamma"]',
      rect: { x: 0, y: 0, w: 10, h: 10 },
    },
    componentes: [],
    pila: null,
    ventana: { ancho: 800, alto: 600 },
    captura: null,
    creado: '2026-12-22T10:00:00.000Z',
    enviar: false,
    proyecto: 'Alfa',
  })

  test('el R-n del proyecto Alfa no guarda Beta ni Gamma (de su ficha), pero sí su propio nombre', async () => {
    const r = new Revision({
      proyectos: async () => [
        { nombre: 'Alfa', ruta: join(raiz, 'Alfa'), visible: null },
        { nombre: 'Beta', ruta: join(raiz, 'Beta'), visible: null },
        { nombre: 'carpeta-gamma', ruta: join(raiz, 'carpeta-gamma'), visible: 'Proyecto Gamma' },
      ],
      datos: new ArchivoRevision(join(datos, 'revision.json')),
      lineasDelPuerto: async () => [],
    })
    const res = await r.comentario(pedido(`Alfa · Beta · Proyecto Gamma · cd "${join(raiz, 'Alfa', 'src')}"`))
    expect(res).toMatchObject({ tipo: 'guardado', codigo: 'R-1', proyecto: 'Alfa' })
    const md = await readFile(join(raiz, 'Alfa/docs/revision/R-1.md'), 'utf8')
    expect(md).toContain(`texto «Alfa · un proyecto · un proyecto · cd "…${join('/Alfa', 'src')}"»`)
    expect(md).not.toContain(raiz)
    expect(md).toContain('selector `div.barra > button[title="un proyecto"]`')
    expect(md).not.toMatch(/Beta|Gamma/)
  })

  test('un nombre que Alfa usa en sus documentos (su sección Notas) queda como está', async () => {
    await mkdir(join(raiz, 'Alfa', 'docs'), { recursive: true })
    await writeFile(join(raiz, 'Alfa', 'docs', 'estado.md'), '# Estado\nLa sección Notas está hecha.\n')
    const r = new Revision({
      proyectos: async () => [
        { nombre: 'Alfa', ruta: join(raiz, 'Alfa') },
        { nombre: 'Notas', ruta: join(raiz, 'Notas') },
        { nombre: 'Beta', ruta: join(raiz, 'Beta') },
      ],
      datos: new ArchivoRevision(join(datos, 'revision.json')),
      lineasDelPuerto: async () => [],
    })
    await r.comentario(pedido('Notas · Beta'))
    const md = await readFile(join(raiz, 'Alfa/docs/revision/R-1.md'), 'utf8')
    expect(md).toContain('texto «Notas · un proyecto»')
  })
})
