// T-187: con varias IA escribiendo, la lista de proyectos relee solo los que cambiaron y no corre una detrás de otra.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { TarjetaProyecto } from '../src/compartido/puente'
import { listarProyectos } from '../src/main/app/proyectos'
import { RecuerdoTarjetas } from '../src/main/core/recuerdo-tarjetas'
import { sinApilar } from '../src/main/core/salud'

describe('el recuerdo de tarjetas', () => {
  it('devuelve la recordada hasta que se olvida o vence', async () => {
    let ahora = 0
    const r = new RecuerdoTarjetas<string>(() => ahora, 1000)
    let lecturas = 0
    const leer = async () => `v${++lecturas}`
    expect(await r.tomarOLeer('A', leer)).toBe('v1')
    expect(await r.tomarOLeer('A', leer)).toBe('v1')
    r.olvidar('A')
    expect(await r.tomarOLeer('A', leer)).toBe('v2')
    ahora = 1001
    expect(await r.tomarOLeer('A', leer)).toBe('v3')
    r.olvidarTodo()
    expect(r.tomar('A')).toBeUndefined()
  })

  it('no guarda una lectura que empezó antes de olvidarla: quedó vieja', async () => {
    const r = new RecuerdoTarjetas<string>()
    let soltar: () => void = () => {}
    const lenta = r.leer(
      'A',
      () =>
        new Promise<string>((ok) => {
          soltar = () => ok('vieja')
        }),
    )
    r.olvidar('A')
    soltar()
    expect(await lenta).toBe('vieja')
    expect(r.tomar('A')).toBeUndefined()
  })

  it('olvida los proyectos que ya no están', async () => {
    const r = new RecuerdoTarjetas<string>()
    await r.leer('A', async () => 'a')
    await r.leer('B', async () => 'b')
    r.quedarseCon(['B'])
    expect(r.tomar('A')).toBeUndefined()
    expect(r.tomar('B')).toBe('b')
  })
})

describe('la lista con recuerdo', () => {
  let raiz: string
  beforeEach(async () => {
    raiz = await mkdtemp(join(tmpdir(), 'iridium-t187-'))
  })
  afterEach(async () => {
    await rm(raiz, { recursive: true, force: true })
  })
  const estado = (hito: string) => `# Estado\n\n## Hito actual\n${hito}\n\n## Próximo paso\nSeguir.\n`
  async function proyecto(nombre: string, hito: string) {
    await mkdir(join(raiz, nombre, 'docs'), { recursive: true })
    await writeFile(join(raiz, nombre, 'docs', 'estado.md'), estado(hito))
  }
  const hitos = (l: Awaited<ReturnType<typeof listarProyectos>>) =>
    l.tipo === 'lista' ? l.proyectos.map((p) => `${p.nombre}:${p.hito?.numero}`).sort() : []

  it('relee solo el proyecto que se olvidó; uno nuevo entra y uno borrado sale', async () => {
    await proyecto('Alfa', '1 — Exploración')
    await proyecto('Beta', '2 — Definición')
    const recuerdo = new RecuerdoTarjetas<TarjetaProyecto>()
    expect(hitos(await listarProyectos(raiz, '', undefined, recuerdo))).toEqual(['Alfa:1', 'Beta:2'])

    // Cambian los dos, pero la vigilancia solo avisó de Alfa: Beta sigue como estaba.
    await writeFile(join(raiz, 'Alfa', 'docs', 'estado.md'), estado('3 — Investigación'))
    await writeFile(join(raiz, 'Beta', 'docs', 'estado.md'), estado('4 — UX'))
    recuerdo.olvidar(join(raiz, 'Alfa'))
    expect(hitos(await listarProyectos(raiz, '', undefined, recuerdo))).toEqual(['Alfa:3', 'Beta:2'])

    await proyecto('Gamma', '5 — Arquitectura')
    await rm(join(raiz, 'Alfa'), { recursive: true })
    expect(hitos(await listarProyectos(raiz, '', undefined, recuerdo))).toEqual(['Beta:2', 'Gamma:5'])

    // Sin recuerdo, como antes: lee todo.
    expect(hitos(await listarProyectos(raiz))).toEqual(['Beta:4', 'Gamma:5'])
  })
})

describe('la lectura que se repite', () => {
  it('con pausa, junta los pedidos que llegan mientras espera y lee una sola vez más', async () => {
    let lecturas = 0
    const leer = sinApilar(async () => ++lecturas, 50)
    const primera = leer()
    const segunda = leer()
    expect(await primera).toBe(1)
    // Durante la pausa llegan más pedidos: van con la misma.
    const tercera = leer()
    expect(lecturas).toBe(1)
    await new Promise((r) => setTimeout(r, 20))
    expect(lecturas).toBe(1)
    expect(await segunda).toBe(2)
    expect(await tercera).toBe(2)
  })
})
