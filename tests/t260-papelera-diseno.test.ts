// T-260: la papelera de Diseño. Lo que la sección saca de `docs/diseno/` (la maqueta de antes, las versiones que no se
// eligieron, las direcciones elegidas o descartadas) queda un mes, se recupera desde la sección y después se borra solo.
import { cp, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { descartarDireccion, quedarmeConVersion, vistaDiseno } from '../src/main/app/diseno'
import { correrControl } from '../src/main/core/control'
import {
  conDescripcion,
  DIAS_PAPELERA,
  diasQueQuedan,
  dondeVuelve,
  nombreEnPapelera,
  queEs,
  vencido,
} from '../src/main/core/diseno/papelera'
import { leerArchivosDiseno } from '../src/main/infra/diseno/archivos'
import { PapeleraDiseno } from '../src/main/infra/diseno/papelera'
import { ArchivoVistos } from '../src/main/infra/diseno/vistos'

const MUESTRA = join(__dirname, 'muestras', 'diseno')
const DIA = 24 * 60 * 60 * 1000

const VERSION_B = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><title>Lista</title>
<meta name="descripcion" content="la lista como tarjetas grandes">
<link rel="stylesheet" href="../../tokens.css"><link rel="stylesheet" href="../../piezas.css"></head>
<body><a href="../../pantallas/nota.html">Nota</a></body></html>
`

describe('qué es, cuándo vence y adónde vuelve', () => {
  it('solo maquetas, versiones y direcciones', () => {
    expect(queEs('pantallas/lista.html')).toBe('maqueta')
    expect(queEs('versiones/lista/b.html')).toBe('version')
    expect(queEs('direcciones/azul.css')).toBe('direccion')
    expect(queEs('tokens.css')).toBeNull()
    expect(queEs('README.md')).toBeNull()
    expect(queEs('versiones/lista')).toBeNull()
  })
  it('un mes: los días que quedan y cuándo vence', () => {
    const entro = Date.UTC(2026, 11, 1)
    expect(DIAS_PAPELERA).toBe(30)
    expect(diasQueQuedan(entro, entro)).toBe(30)
    expect(diasQueQuedan(entro, entro + 29.5 * DIA)).toBe(1)
    expect(vencido(entro, entro + 30 * DIA - 1)).toBe(false)
    expect(vencido(entro, entro + 30 * DIA)).toBe(true)
  })
  it('vuelve a su lugar si está libre; si no, con otro nombre o como otra versión', () => {
    const hay = new Set(['pantallas/lista.html', 'versiones/lista/a.html', 'direcciones/azul.css'])
    expect(dondeVuelve('direccion', 'direcciones/rojo.css', hay)).toEqual({
      ok: true,
      destino: 'direcciones/rojo.css',
      comoVersion: false,
    })
    expect(dondeVuelve('direccion', 'direcciones/azul.css', hay)).toMatchObject({
      destino: 'direcciones/azul-2.css',
    })
    expect(dondeVuelve('version', 'versiones/lista/b.html', hay)).toMatchObject({
      destino: 'versiones/lista/b.html',
    })
    expect(dondeVuelve('version', 'versiones/lista/a.html', hay)).toMatchObject({
      destino: 'versiones/lista/b.html',
    })
    expect(dondeVuelve('version', 'versiones/nada/a.html', hay)).toEqual({
      ok: false,
      motivo: 'Su maqueta ya no está',
    })
    // La maqueta de antes, con la de hoy en su lugar: como versión, para mirarlas lado a lado.
    expect(dondeVuelve('maqueta', 'pantallas/lista.html', hay)).toEqual({
      ok: true,
      destino: 'versiones/lista/b.html',
      comoVersion: true,
    })
    expect(dondeVuelve('maqueta', 'pantallas/nota.html', hay)).toMatchObject({
      destino: 'pantallas/nota.html',
      comoVersion: false,
    })
  })
  it('el nombre que se muestra y la frase de una versión', () => {
    expect(nombreEnPapelera('version', 'versiones/lista/b.html', 'Lista')).toBe('Lista · versión B')
    expect(nombreEnPapelera('maqueta', 'pantallas/lista.html', null)).toBe('lista')
    expect(nombreEnPapelera('direccion', 'direcciones/azul-apagado.css', null)).toBe('azul-apagado')
    expect(conDescripcion('<html><head><title>X</title></head></html>', 'la de "antes"')).toContain(
      '<head>\n  <meta name="descripcion" content="la de &quot;antes&quot;">',
    )
    expect(conDescripcion(VERSION_B, 'otra')).toContain('<meta name="descripcion" content="otra">')
    expect(conDescripcion(VERSION_B, 'otra')).not.toContain('tarjetas grandes')
  })
})

describe('la papelera en los datos de Iridium', () => {
  let base: string
  let proyecto: string
  let ahora: number
  let papelera: PapeleraDiseno
  const diseno = (...p: string[]) => join(proyecto, 'docs', 'diseno', ...p)
  const mandarA = (p: PapeleraDiseno) => (absoluta: string) =>
    p.mandar(
      proyecto,
      absoluta
        .slice(diseno().length + 1)
        .split(/[\\/]/)
        .join('/'),
    )

  beforeEach(async () => {
    base = await mkdtemp(join(tmpdir(), 'iridium-t260-'))
    proyecto = join(base, 'Alfa')
    await cp(MUESTRA, proyecto, { recursive: true })
    await mkdir(diseno('versiones', 'lista'), { recursive: true })
    await writeFile(diseno('versiones', 'lista', 'b.html'), VERSION_B)
    await writeFile(
      diseno('versiones', 'lista', 'c.html'),
      VERSION_B.replace('tarjetas grandes', 'una tabla'),
    )
    ahora = Date.UTC(2026, 11, 1, 12)
    papelera = new PapeleraDiseno(join(base, 'datos', 'papelera-diseno'), () => ahora)
  })
  afterEach(() => rm(base, { recursive: true, force: true }))

  it('Quedarme con esta: la de antes y las versiones no elegidas quedan en la papelera, y la sección las muestra', async () => {
    await quedarmeConVersion(proyecto, 'pantallas/lista.html', 'versiones/lista/b.html', mandarA(papelera))
    const v = await vistaDiseno(proyecto, 'maqueta://x/', new ArchivoVistos(join(base, 'd.json')), papelera)
    if (v.tipo !== 'diseno') throw new Error('sin diseño')
    expect(v.papelera.map((e) => [e.tipo, e.archivo, e.nombre, e.frase, e.dias])).toEqual([
      ['maqueta', 'pantallas/lista.html', 'Lista', null, 30],
      ['version', 'versiones/lista/c.html', 'Lista · versión C', 'la lista como una tabla', 30],
    ])
    // Fuera de docs/diseno: el control no los ve.
    expect(await readdir(diseno('versiones'))).toEqual([])
  })
  it('recuperar la maqueta de antes: vuelve como versión, con sus enlaces y su frase, y el control no dice nada', async () => {
    const antes = await readFile(diseno('pantallas', 'lista.html'), 'utf8')
    await quedarmeConVersion(proyecto, 'pantallas/lista.html', 'versiones/lista/b.html', mandarA(papelera))
    const [maqueta] = await papelera.de(proyecto)
    if (!maqueta) throw new Error('vacía')
    expect(await papelera.recuperar(proyecto, maqueta.id)).toBe('versiones/lista/a.html')
    const vuelta = await readFile(diseno('versiones', 'lista', 'a.html'), 'utf8')
    expect(vuelta).toContain('href="../../tokens.css"')
    expect(vuelta).toContain(
      '<meta name="descripcion" content="La de antes, recuperada de la papelera (2026-12-01)">',
    )
    expect(vuelta.replace(/\s*<meta name="descripcion"[^>]*>/, '')).toBe(
      antes
        .replace('../tokens.css', '../../tokens.css')
        .replace('../piezas.css', '../../piezas.css')
        .replace('href="nota.html"', 'href="../../pantallas/nota.html"'),
    )
    const diseno_ = await leerArchivosDiseno(proyecto)
    expect(
      correrControl({
        estados: [],
        trabajo: null,
        respuestas: new Map(),
        documentos: [],
        frentes: [],
        diseno: diseno_,
      })
        .filter((x) => x.regla === 'diseno' && x.archivo.includes('versiones/'))
        .map((x) => `${x.archivo} ${x.texto}`),
    ).toEqual([])
    // Y la versión que no se eligió vuelve a su lugar.
    const [version] = await papelera.de(proyecto)
    if (!version) throw new Error('vacía')
    expect(await papelera.recuperar(proyecto, version.id)).toBe('versiones/lista/c.html')
    expect(await papelera.de(proyecto)).toEqual([])
    await expect(papelera.recuperar(proyecto, version.id)).rejects.toThrow('Eso ya no está en la papelera')
  })
  it('una dirección descartada vuelve a las guardadas', async () => {
    const css = await readFile(diseno('direcciones', 'azul-apagado.css'), 'utf8')
    await descartarDireccion(proyecto, 'direcciones/azul-apagado.css', mandarA(papelera))
    const [d] = await papelera.de(proyecto)
    expect(d).toMatchObject({ tipo: 'direccion', nombre: 'azul-apagado' })
    expect(d?.frase).toBeTruthy()
    expect(await papelera.recuperar(proyecto, d?.id ?? '')).toBe('direcciones/azul-apagado.css')
    expect(await readFile(diseno('direcciones', 'azul-apagado.css'), 'utf8')).toBe(css)
  })
  it('al mes se borra sola, también lo de otros proyectos; lo más nuevo sigue', async () => {
    await descartarDireccion(proyecto, 'direcciones/azul-apagado.css', mandarA(papelera))
    ahora += 20 * DIA
    await quedarmeConVersion(proyecto, 'pantallas/lista.html', null, mandarA(papelera))
    expect((await papelera.de(proyecto)).map((e) => [e.tipo, e.dias])).toEqual([
      ['version', 30],
      ['version', 30],
      ['direccion', 10],
    ])
    ahora += 10 * DIA
    expect((await papelera.de(proyecto)).map((e) => e.tipo)).toEqual(['version', 'version'])
    // El archivo de la vencida se borró de verdad; quedan el índice y las dos versiones.
    expect((await readdir(join(base, 'datos', 'papelera-diseno'))).length).toBe(3)
    // Otra instancia (Iridium abierto de nuevo) lee lo mismo.
    const otra = new PapeleraDiseno(join(base, 'datos', 'papelera-diseno'), () => ahora)
    expect((await otra.de(proyecto)).map((e) => e.tipo)).toEqual(['version', 'version'])
    expect(await otra.de(join(base, 'Beta'))).toEqual([])
    ahora += 30 * DIA
    expect(await otra.vaciarVencidas()).toBe(2)
  })
  it('una versión cuya maqueta ya no está no vuelve; lo que no es de Diseño no entra', async () => {
    await quedarmeConVersion(proyecto, 'pantallas/lista.html', null, mandarA(papelera))
    await rm(diseno('pantallas', 'lista.html'))
    const [v] = await papelera.de(proyecto)
    await expect(papelera.recuperar(proyecto, v?.id ?? '')).rejects.toThrow('Su maqueta ya no está')
    expect(await papelera.de(proyecto)).toHaveLength(2)
    await expect(papelera.mandar(proyecto, 'tokens.css')).rejects.toThrow('no es algo que vaya')
  })
  it('un índice roto no frena: empieza vacía', async () => {
    await mkdir(join(base, 'datos', 'papelera-diseno'), { recursive: true })
    await writeFile(join(base, 'datos', 'papelera-diseno', 'indice.json'), '{roto')
    expect(await papelera.de(proyecto)).toEqual([])
  })
})
