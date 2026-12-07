// T-187: al abrir, la ventana vuelve al proyecto de antes sin esperar la lista y pide varias cosas a la vez. Dos pedidos
// juntos de los borradores de la Bandeja (o de lo escrito sin mandar) esperan la misma lectura del archivo: antes, el
// segundo veía la lista todavía vacía y la pregunta salía sin lo marcado.
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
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
