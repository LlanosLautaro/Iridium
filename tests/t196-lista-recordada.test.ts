// T-196: la última lista de proyectos se recuerda en los datos de Iridium y se muestra al abrir, mientras se lee la
// de verdad. Solo vale para la misma carpeta de proyectos; rota o de otra forma, no se usa.
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { ListaProyectos, TarjetaProyecto } from '../src/compartido/puente'
import { ArchivoListaRecordada, interpretarListaRecordada } from '../src/main/infra/lista-recordada'

let datos: string
let archivo: string

beforeEach(async () => {
  datos = await mkdtemp(join(tmpdir(), 'iridium-t196-'))
  archivo = join(datos, 'lista-recordada.json')
})
afterEach(async () => {
  await rm(datos, { recursive: true, force: true })
})

const tarjeta = (nombre: string, ruta: string) => ({ nombre, ruta }) as TarjetaProyecto
const lista = (raiz: string, ...proyectos: TarjetaProyecto[]): ListaProyectos => ({
  tipo: 'lista',
  raiz,
  proyectos,
  iridium: { carpeta: '', ideas: null, skills: null, mudanza: null },
})

describe('la lista recordada (T-196)', () => {
  it('guarda la lista y la devuelve para la misma carpeta, con el nombre de la ficha y en su orden', async () => {
    const a = new ArchivoListaRecordada(archivo)
    await a.guardar(
      lista('C:/Proyectos', tarjeta('Alfa Real', 'C:/Proyectos/alfa'), tarjeta('Beta', 'C:/Proyectos/Beta')),
    )
    const leida = await new ArchivoListaRecordada(archivo).leer('c:/proyectos/')
    expect(leida?.proyectos.map((p) => p.nombre)).toEqual(['Alfa Real', 'Beta'])
  })

  it('de otra carpeta de proyectos no se usa', async () => {
    const a = new ArchivoListaRecordada(archivo)
    await a.guardar(lista('C:/Proyectos', tarjeta('Alfa', 'C:/Proyectos/Alfa')))
    expect(await a.leer('D:/Otros')).toBeNull()
  })

  it('sin archivo, roto o de otra forma, null (la ventana espera la lista como antes)', async () => {
    const a = new ArchivoListaRecordada(archivo)
    expect(await a.leer('C:/Proyectos')).toBeNull()
    await writeFile(archivo, '{ roto')
    expect(await a.leer('C:/Proyectos')).toBeNull()
    expect(interpretarListaRecordada(JSON.stringify({ version: 2, lista: lista('C:/P') }))).toBeNull()
    expect(
      interpretarListaRecordada(
        JSON.stringify({ version: 1, lista: { ...lista('C:/P'), proyectos: [{ ruta: 1 }] } }),
      ),
    ).toBeNull()
  })

  it('una lista con error no pisa la última buena', async () => {
    const a = new ArchivoListaRecordada(archivo)
    await a.guardar(lista('C:/Proyectos', tarjeta('Alfa', 'C:/Proyectos/Alfa')))
    await a.guardar({
      tipo: 'error',
      raiz: 'C:/Proyectos',
      mensaje: 'no está',
      iridium: lista('x').iridium,
    } as ListaProyectos)
    expect((await a.leer('C:/Proyectos'))?.proyectos).toHaveLength(1)
  })

  it('no reescribe el archivo si la lista no cambió', async () => {
    const a = new ArchivoListaRecordada(archivo)
    const l = lista('C:/Proyectos', tarjeta('Alfa', 'C:/Proyectos/Alfa'))
    await a.guardar(l)
    await writeFile(archivo, (await readFile(archivo, 'utf8')).replace('Alfa"', 'Tocado"'))
    await a.guardar(l)
    expect(await readFile(archivo, 'utf8')).toContain('Tocado')
  })
})
