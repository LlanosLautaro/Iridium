// T-187: al abrir, la ventana vuelve al proyecto de antes sin esperar la lista y pide varias cosas a la vez. Dos pedidos
// juntos de los borradores de la Bandeja (o de lo escrito sin mandar) esperan la misma lectura del archivo: antes, el
// segundo veía la lista todavía vacía y la pregunta salía sin lo marcado.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ArchivoBorradores } from '../src/main/infra/borradores'
import { ArchivoEscritos } from '../src/main/infra/escritos'

let carpeta: string
beforeEach(async () => {
  carpeta = await mkdtemp(join(tmpdir(), 'iridium-t187-'))
})
afterEach(async () => {
  await rm(carpeta, { recursive: true, force: true, maxRetries: 5 })
})

describe('dos lecturas a la vez del mismo archivo de datos', () => {
  it('los borradores: las dos ven lo guardado', async () => {
    const archivo = join(carpeta, 'borradores.json')
    const guardado = {
      pregunta: '¿Va?',
      borrador: { opcion: null, otro: '', nota: 'a medias', marcas: [true], notas: [''] },
      guardado: 1,
    }
    await writeFile(archivo, JSON.stringify({ version: 1, borradores: { 'C:Alfa|Q-4': guardado } }))
    const borradores = new ArchivoBorradores(archivo)
    const [a, b] = await Promise.all([borradores.de('C:Alfa', 'Q-4'), borradores.de('C:Alfa', 'Q-4')])
    expect(a?.borrador.nota).toBe('a medias')
    expect(b?.borrador.nota).toBe('a medias')
  })

  it('lo escrito sin mandar: las dos lo ven', async () => {
    const archivo = join(carpeta, 'escritos.json')
    const antes = new ArchivoEscritos(archivo)
    await antes.guardar('C:Alfa', { texto: 'sin mandar', adjuntos: [] })
    const escritos = new ArchivoEscritos(archivo)
    const [a, b] = await Promise.all([escritos.todos(), escritos.todos()])
    expect(a.get('C:Alfa')?.texto).toBe('sin mandar')
    expect(b.get('C:Alfa')?.texto).toBe('sin mandar')
  })
})

// Al abrir, «Mientras no estabas» pedía las preguntas del proyecto una vez por renglón (60 juntas con los datos reales,
// tools/medir-instalada.ts) y cada pedido recorría y leía todos los documentos: unas 100 mil lecturas que dejaban la
// lista de proyectos, la Bandeja y la conversación haciendo fila 20 s. Los pedidos juntos comparten la lectura.
describe('muchos pedidos a la vez de los documentos de un proyecto', () => {
  const leidos: string[] = []
  beforeEach(() => {
    leidos.length = 0
    vi.resetModules()
    vi.doMock('../src/main/infra/documentos', async (original) => {
      const real = await original<typeof import('../src/main/infra/documentos')>()
      return {
        ...real,
        leerDocumento: (c: string, ruta: string) => {
          leidos.push(ruta)
          return real.leerDocumento(c, ruta)
        },
      }
    })
  })
  afterEach(() => vi.doUnmock('../src/main/infra/documentos'))

  const proyecto = async () => {
    await mkdir(join(carpeta, 'docs'), { recursive: true })
    await writeFile(
      join(carpeta, 'docs', 'estado.md'),
      '# Estado\n\n## Preguntas abiertas\n- **Q-1 — ¿Va?**\n  Tipo: decisión\n  Opciones: A) Sí · B) No\n',
    )
    await writeFile(join(carpeta, 'docs', 'otro.md'), '# Otro\n')
  }

  it('sesenta pedidos juntos leen cada documento una vez, y todos ven lo mismo', async () => {
    await proyecto()
    const { Documentos } = await import('../src/main/app/documentos')
    const docs = new Documentos()
    const todos = await Promise.all(Array.from({ length: 60 }, () => docs.de(carpeta)))
    expect(todos.every((d) => d.rutas().includes('docs/estado.md'))).toBe(true)
    expect(leidos.filter((r) => r === 'docs/estado.md')).toHaveLength(1)
    expect(leidos.filter((r) => r === 'docs/otro.md')).toHaveLength(1)
  })

  it('un pedido que llega después de un cambio lo ve, aunque haya una lectura en curso', async () => {
    await proyecto()
    const { Documentos } = await import('../src/main/app/documentos')
    const docs = new Documentos()
    const primero = docs.de(carpeta)
    await writeFile(join(carpeta, 'docs', 'nuevo.md'), '# Nuevo\n')
    const segundo = docs.de(carpeta)
    await primero
    expect((await segundo).rutas()).toContain('docs/nuevo.md')
  })

  it('las preguntas de la Bandeja: sesenta pedidos juntos arman la lista dos veces como mucho', async () => {
    await proyecto()
    const { Pendientes } = await import('../src/main/app/pendientes')
    const { ArchivoBorradores } = await import('../src/main/infra/borradores')
    const pendientes = new Pendientes(new ArchivoBorradores(join(carpeta, 'borradores.json')))
    const todos = await Promise.all(Array.from({ length: 60 }, () => pendientes.proyecto(carpeta)))
    expect(todos.every((p) => p.tipo === 'ok' && p.pendientes[0]?.codigo === 'Q-1')).toBe(true)
    expect(new Set(todos).size).toBeLessThanOrEqual(2)
  })
})
