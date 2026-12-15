// D-353 (T-260): lo que va solo a la papelera de Diseño. Las versiones y direcciones que nadie abrió en 30 días se
// juntan al abrir Diseño; las maquetas del índice y tokens.css, nunca. Abrir una (agrandarla, mirarla lado a lado,
// probarla) o recuperarla vuelve a contar desde ese día.
import { cp, mkdir, mkdtemp, readdir, rm, utimes, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { juntarOlvidadas, marcarVista, vistaDiseno } from '../src/main/app/diseno'
import { DIAS_SIN_ABRIR, olvidadas, seJuntaSola } from '../src/main/core/diseno/papelera'
import { ArchivoAbiertos } from '../src/main/infra/diseno/abiertos'
import { PapeleraDiseno } from '../src/main/infra/diseno/papelera'
import { ArchivoVistos } from '../src/main/infra/diseno/vistos'

const MUESTRA = join(__dirname, 'muestras', 'diseno')
const DIA = 24 * 60 * 60 * 1000

const VERSION = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><title>Lista</title>
<meta name="descripcion" content="la lista como tarjetas grandes">
<link rel="stylesheet" href="../../tokens.css"></head><body></body></html>
`

describe('qué se junta solo', () => {
  it('versiones y direcciones, también las anteriores; nunca las maquetas del índice ni los tokens', () => {
    expect(seJuntaSola('versiones/lista/b.html')).toBe(true)
    expect(seJuntaSola('direcciones/azul.css')).toBe(true)
    expect(seJuntaSola('direcciones/anterior-2026-11-01.css')).toBe(true)
    expect(seJuntaSola('pantallas/lista.html')).toBe(false)
    expect(seJuntaSola('tokens.css')).toBe(false)
    expect(seJuntaSola('piezas.html')).toBe(false)
  })
  it('a los 30 días de lo último que les pasó: abrirse, verse por primera vez o cambiar su archivo', () => {
    const hoy = Date.UTC(2026, 11, 31)
    const hace = (d: number) => hoy - d * DIA
    expect(DIAS_SIN_ABRIR).toBe(30)
    const abiertos = new Map([
      ['versiones/lista/b.html', hace(30)],
      ['versiones/lista/c.html', hace(29)],
      ['direcciones/azul.css', hace(60)],
      ['pantallas/lista.html', hace(90)],
    ])
    expect(
      olvidadas(
        [
          { archivo: 'versiones/lista/b.html', ms: hace(40) },
          { archivo: 'versiones/lista/c.html', ms: hace(40) },
          // La IA la cambió hace 5 días: es nueva.
          { archivo: 'direcciones/azul.css', ms: hace(5) },
          { archivo: 'pantallas/lista.html', ms: hace(90) },
          // Sin fecha de apertura todavía: no se mueve.
          { archivo: 'direcciones/rojo.css', ms: hace(90) },
        ],
        abiertos,
        hoy,
      ),
    ).toEqual(['versiones/lista/b.html'])
  })
})

describe('al abrir Diseño', () => {
  let base: string
  let proyecto: string
  let ahora: number
  let papelera: PapeleraDiseno
  let abiertos: ArchivoAbiertos
  const diseno = (...p: string[]) => join(proyecto, 'docs', 'diseno', ...p)
  /** Todo lo de docs/diseno/ con la fecha de hace 100 días: así cuenta solo la apertura. */
  const envejecer = async (...archivos: string[][]) => {
    const viejo = new Date(ahora - 100 * DIA)
    for (const a of archivos) await utimes(diseno(...a), viejo, viejo)
  }

  beforeEach(async () => {
    base = await mkdtemp(join(tmpdir(), 'iridium-d353-'))
    proyecto = join(base, 'Alfa')
    await cp(MUESTRA, proyecto, { recursive: true })
    await mkdir(diseno('versiones', 'lista'), { recursive: true })
    await writeFile(diseno('versiones', 'lista', 'b.html'), VERSION)
    await writeFile(diseno('versiones', 'lista', 'c.html'), VERSION.replace('tarjetas grandes', 'una tabla'))
    ahora = Date.now()
    await envejecer(
      ['versiones', 'lista', 'b.html'],
      ['versiones', 'lista', 'c.html'],
      ['direcciones', 'azul-apagado.css'],
    )
    papelera = new PapeleraDiseno(join(base, 'datos', 'papelera-diseno'), () => ahora)
    abiertos = new ArchivoAbiertos(join(base, 'datos', 'diseno-abiertos.json'), () => ahora)
  })
  afterEach(() => rm(base, { recursive: true, force: true }))

  it('la primera vez empieza a contar: nada se va aunque los archivos sean viejos', async () => {
    expect(await juntarOlvidadas(proyecto, abiertos, papelera, ahora)).toBe(0)
    ahora += 29 * DIA
    expect(await juntarOlvidadas(proyecto, abiertos, papelera, ahora)).toBe(0)
    expect(await papelera.de(proyecto)).toEqual([])
  })

  it('a los 30 días sin abrir, las versiones y la dirección van solas; la maqueta y los tokens quedan', async () => {
    await juntarOlvidadas(proyecto, abiertos, papelera, ahora)
    ahora += 30 * DIA
    expect(await juntarOlvidadas(proyecto, abiertos, papelera, ahora)).toBe(3)
    const v = await vistaDiseno(proyecto, 'maqueta://x/', new ArchivoVistos(join(base, 'd.json')), papelera)
    if (v.tipo !== 'diseno') throw new Error('sin diseño')
    expect(v.papelera.map((e) => [e.tipo, e.archivo, e.sola, e.dias]).sort()).toEqual([
      ['direccion', 'direcciones/azul-apagado.css', true, 30],
      ['version', 'versiones/lista/b.html', true, 30],
      ['version', 'versiones/lista/c.html', true, 30],
    ])
    expect(v.direcciones).toEqual([])
    expect(v.grupos.flatMap((g) => g.maquetas.map((m) => m.archivo))).toContain('pantallas/lista.html')
    // La carpeta de las versiones de la maqueta, vacía, se quita (como al quedarse con una); tokens.css sigue.
    expect(await readdir(diseno('versiones'))).toEqual([])
    expect(await readdir(diseno())).toContain('tokens.css')
  })

  it('abrir una versión o probar una dirección vuelve a contar desde ese día', async () => {
    await juntarOlvidadas(proyecto, abiertos, papelera, ahora)
    ahora += 20 * DIA
    const vistos = new ArchivoVistos(join(base, 'd.json'))
    await marcarVista(proyecto, 'versiones/lista/b.html', vistos, abiertos)
    await marcarVista(proyecto, 'direcciones/azul-apagado.css', vistos, abiertos)
    ahora += 15 * DIA
    expect(await juntarOlvidadas(proyecto, abiertos, papelera, ahora)).toBe(1)
    expect((await papelera.de(proyecto)).map((e) => e.archivo)).toEqual(['versiones/lista/c.html'])
    // Otra instancia (Iridium abierto de nuevo) recuerda las aperturas.
    const otra = new ArchivoAbiertos(join(base, 'datos', 'diseno-abiertos.json'), () => ahora)
    ahora += 16 * DIA
    expect(await juntarOlvidadas(proyecto, otra, papelera, ahora)).toBe(2)
  })

  it('lo recuperado vuelve a contar desde hoy y no se va de nuevo al abrir Diseño', async () => {
    await juntarOlvidadas(proyecto, abiertos, papelera, ahora)
    ahora += 31 * DIA
    await juntarOlvidadas(proyecto, abiertos, papelera, ahora)
    const d = (await papelera.de(proyecto)).find((e) => e.tipo === 'direccion')
    const destino = await papelera.recuperar(proyecto, d?.id ?? '')
    await abiertos.abrir(proyecto, destino)
    expect(await juntarOlvidadas(proyecto, abiertos, papelera, ahora)).toBe(0)
    expect(await readdir(diseno('direcciones'))).toEqual(['azul-apagado.css'])
  })
})
