// T-455: Iridium se cerraba porque las lecturas de las preguntas se apilaban por cientos. Acá: que no se apilen, que
// sigan diciendo lo mismo, y cuándo el registro anota la memoria.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const leidos: string[] = []
const escritos: string[] = []
vi.mock('node:fs/promises', async (original) => {
  const fs = await original<typeof import('node:fs/promises')>()
  return {
    ...fs,
    readFile: (async (ruta: string, ...resto: []) => {
      leidos.push(String(ruta))
      // Un disco ocupado: sin esto, cada lectura termina antes de que llegue el pedido siguiente.
      await new Promise((r) => setTimeout(r, 5))
      return fs.readFile(ruta, ...resto)
    }) as typeof fs.readFile,
    writeFile: (async (ruta: string, ...resto: [string]) => {
      escritos.push(String(ruta))
      return fs.writeFile(ruta, ...resto)
    }) as typeof fs.writeFile,
  }
})

import { leerPreguntasAbiertas } from '../src/main/app/proyectos'
import { EnCurso } from '../src/main/core/en-curso'
import {
  conLugares,
  type MemoriaPrincipal,
  REPETIR_MEMORIA_MS,
  sinApilarPorClave,
  textoMemoria,
  VigiaMemoria,
} from '../src/main/core/salud'
import { medirMemoria } from '../src/main/infra/salud'
import { ArchivoSesiones, type ResumenSesion } from '../src/main/infra/sesiones'

let alfa: string
const estado = (codigos: string[]) =>
  `# Estado\n\n## Preguntas abiertas\n${codigos.map((c) => `- **${c} — ¿Va ${c}?**\n  Tipo: consulta\n`).join('')}`
const responder = (codigo: string) =>
  writeFile(
    join(alfa, 'docs', 'respuestas', `${codigo}.md`),
    `# Respuesta a ${codigo}\n\n**Pregunta:** ¿Va ${codigo}?\n**Estado:** respondida\n\n## Respuesta\nSí.\n`,
  )

beforeEach(async () => {
  alfa = await mkdtemp(join(tmpdir(), 't455-'))
  await mkdir(join(alfa, 'docs', 'respuestas'), { recursive: true })
  await mkdir(join(alfa, 'docs', 'modulos', 'armas'), { recursive: true })
  await writeFile(join(alfa, 'docs', 'estado.md'), estado(['Q-1', 'Q-2']))
  await writeFile(join(alfa, 'docs', 'modulos', 'armas', 'estado.md'), estado(['Q-3']))
  for (let n = 10; n < 60; n++) await responder(`Q-${n}`)
  leidos.length = 0
})
afterEach(() => rm(alfa, { recursive: true, force: true }))

describe('las preguntas sin responder', () => {
  it('cien pedidos juntos leen los documentos dos veces, no cien', async () => {
    const todas = await Promise.all(Array.from({ length: 100 }, () => leerPreguntasAbiertas(alfa)))
    for (const t of todas) expect(t.map((q) => q.codigo)).toEqual(['Q-1', 'Q-2', 'Q-3'])
    expect(leidos.filter((r) => r === join(alfa, 'docs', 'estado.md'))).toHaveLength(2)
  })

  it('no lee las respuestas de preguntas que ya no están abiertas', async () => {
    await responder('Q-2')
    leidos.length = 0
    expect((await leerPreguntasAbiertas(alfa)).map((q) => q.codigo)).toEqual(['Q-1', 'Q-3'])
    expect(leidos.filter((r) => r.includes('respuestas'))).toEqual([
      join(alfa, 'docs', 'respuestas', 'Q-2.md'),
    ])
  })

  it('lo que se responde mientras se está leyendo sale en el pedido siguiente', async () => {
    const primera = leerPreguntasAbiertas(alfa)
    await responder('Q-1')
    const despues = await leerPreguntasAbiertas(alfa)
    expect(despues.map((q) => q.codigo)).toEqual(['Q-2', 'Q-3'])
    await primera
  })
})

describe('sesiones.json', () => {
  it('cincuenta cambios juntos se guardan todos, en dos escrituras', async () => {
    const archivo = join(alfa, 'sesiones.json')
    const s = new ArchivoSesiones(archivo)
    const inicial: ResumenSesion = {
      ruta: alfa,
      empezadaEn: 'iridium',
      ultimoUso: null,
      detenida: false,
      ultimoEstado: null,
      preguntas: [],
    }
    await s.de('nada')
    escritos.length = 0
    await Promise.all(Array.from({ length: 50 }, (_, n) => s.guardar(`c${n}`, inicial, { ultimoUso: n })))
    expect(escritos.filter((r) => r.startsWith(archivo))).toHaveLength(2)
    const otra = new ArchivoSesiones(archivo)
    for (let n = 0; n < 50; n++) expect((await otra.de(`c${n}`))?.ultimoUso).toBe(n)
  })
})

describe('sinApilarPorClave y conLugares', () => {
  it('cada carpeta tiene su fila y, si una falla, la siguiente vuelve a leer', async () => {
    const pedidas: string[] = []
    let falla = true
    const leer = sinApilarPorClave(async (c) => {
      pedidas.push(c)
      if (c === 'b' && falla) throw new Error('no se pudo')
      return c
    })
    expect(await Promise.all([leer('a'), leer('a'), leer('a')])).toEqual(['a', 'a', 'a'])
    await expect(leer('b')).rejects.toThrow('no se pudo')
    falla = false
    expect(await leer('b')).toBe('b')
    expect(pedidas).toEqual(['a', 'a', 'b', 'b'])
  })

  it('corre como mucho los lugares que hay, en orden, también si uno falla', async () => {
    const enLugar = conLugares(2)
    let vivos = 0
    let maximo = 0
    const orden: number[] = []
    const r = await Promise.allSettled(
      [0, 1, 2, 3, 4].map((n) =>
        enLugar(async () => {
          vivos++
          maximo = Math.max(maximo, vivos)
          orden.push(n)
          await new Promise((s) => setTimeout(s, 5))
          vivos--
          if (n === 1) throw new Error('no')
          return n
        }),
      ),
    )
    expect(maximo).toBe(2)
    expect(orden).toEqual([0, 1, 2, 3, 4])
    expect(r.map((x) => x.status)).toEqual(['fulfilled', 'rejected', 'fulfilled', 'fulfilled', 'fulfilled'])
  })
})

describe('la memoria en el registro', () => {
  const tipos = (v: VigiaMemoria, js: number[], desde = 0) =>
    js.map((x, i) => v.medir(x, desde + i * 2000)?.tipo ?? '-')

  it('anota al pasar los 600 MB, cada vez que crece la mitad más y al bajar', () => {
    const v = new VigiaMemoria()
    expect(tipos(v, [300, 599, 650, 700, 980, 1500, 3300, 900, 390, 390])).toEqual([
      '-',
      '-',
      'sube',
      '-',
      'sube',
      'sube',
      'sube',
      '-',
      'baja',
      '-',
    ])
  })

  it('al bajar y volver a subir enseguida lo dice de nuevo', () => {
    const v = new VigiaMemoria()
    expect(tipos(v, [700, 300, 700, 1500, 300, 3000])).toEqual([
      'sube',
      'baja',
      'sube',
      'sube',
      'baja',
      'sube',
    ])
  })

  it('si sube y baja sin parar no llena el registro, y cerca del techo lo dice igual', () => {
    const v = new VigiaMemoria()
    const serrucho = Array.from({ length: 200 }, (_, i) => (i % 2 ? 300 : 800))
    expect(tipos(v, serrucho).filter((x) => x === 'sube')).toHaveLength(5)
    expect(v.medir(3000, 401_000)?.tipo).toBe('sube')
    expect(v.medir(300, 402_000)).toEqual({ tipo: 'baja', pico: 3000 })
    expect(v.medir(800, 402_000 + REPETIR_MEMORIA_MS)?.tipo).toBe('sube')
  })

  it('mientras sigue alta lo repite cada diez minutos', () => {
    const v = new VigiaMemoria()
    expect(v.medir(700, 0)?.tipo).toBe('sube')
    expect(v.medir(720, REPETIR_MEMORIA_MS - 1)).toBeNull()
    expect(v.medir(720, REPETIR_MEMORIA_MS)?.tipo).toBe('sube')
    expect(v.medir(720, REPETIR_MEMORIA_MS + 2000)).toBeNull()
  })

  it('dice lo que está en marcha, cuántas veces y desde cuándo', async () => {
    let t = 0
    const e = new EnCurso(() => t)
    let soltar = () => {}
    const espera = new Promise<void>((r) => {
      soltar = r
    })
    const a = e.llevar('documentos de Beta', () => espera)
    const b = [e.llevar('preguntas de Alfa', () => espera), e.llevar('preguntas de Alfa', () => espera)]
    t = 38_000
    const m: MemoriaPrincipal = { js: 912, grandes: 640, externa: 52, total: 1200 }
    expect(textoMemoria(m, e.texto(), ['Alfa'])).toBe(
      'JavaScript 912 MB (objetos grandes 640), fuera de JavaScript 52 MB, proceso principal entero 1200 MB; ' +
        'en marcha: preguntas de Alfa ×2 (38 s), documentos de Beta (38 s); trabajando: Alfa',
    )
    soltar()
    await Promise.all([a, ...b])
    await expect(e.llevar('falla', () => Promise.reject(new Error('x')))).rejects.toThrow('x')
    expect(e.texto()).toBe('')
  })

  it('mide la del proceso de verdad', () => {
    const m = medirMemoria()
    expect(m.js).toBeGreaterThan(5)
    expect(m.total).toBeGreaterThan(m.js / 2)
    expect(m.grandes).toBeLessThanOrEqual(m.js)
  })
})
