// Los cambios y las versiones en la Biblioteca (PL-I29, T-372, E-112): qué cambió dicho para leerlo, en qué se
// distinguen la tuya y la nueva, y el único que escribe al volver, borrar, elegir y deshacer; también si no se vio lo
// último, con un corte en cada punto y con dos a la vez.
import { cp, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  type CambioVisto,
  cuandoCambio,
  deCuando,
  detalleDeEntrada,
  diaDeCambio,
  fraseDeCambio,
} from '../src/compartido/biblioteca'
import { citaJuntar } from '../src/compartido/citas'
import {
  borrarEntrada,
  deshacerEleccion,
  elegirVersion,
  leerCambiosVista,
  leerQueCambio,
  leerVersiones,
  leerVersionNueva,
  type ParaCambios,
  volverA,
} from '../src/main/app/biblioteca-cambios'
import { type CambioBiblioteca, huellaDe, juntos, sinLaLlegada } from '../src/main/core/biblioteca-cambios'
import { enLimpio, enQueSeDistinguen, queCambio } from '../src/main/core/biblioteca-diferencias'
import { CarpetaBiblioteca } from '../src/main/infra/biblioteca'
import { entradasDelFramework } from '../src/main/infra/biblioteca-guardada'

const R = 'juegos/a.md'
const de = (t: string, ruta = R) => new Map([[ruta, t]])

describe('qué cambió', () => {
  it('cada renglón va con el que lo reemplazó, y lo sumado, solo; sin las marcas de Markdown', () => {
    const antes = '# Uno\n\n- Los textos: un botón dice **qué hace**.\n- Queda igual.\n'
    const ahora =
      '# Uno\n\n- Con la letra grande nada se corta.\n- Los textos: un botón dice **qué hace**, también en una confirmación.\n- Queda igual.\n'
    expect(queCambio(de(antes), de(ahora))).toEqual([
      { archivo: null, antes: null, ahora: 'Con la letra grande nada se corta.' },
      {
        archivo: null,
        antes: 'Los textos: un botón dice qué hace.',
        ahora: 'Los textos: un botón dice qué hace, también en una confirmación.',
      },
    ])
  })
  it('lo que no se parece en nada va junto: lo que salió y lo que entró en su lugar', () => {
    expect(queCambio(de('Perro.\nGato.\n'), de('Una mesa larga.\n'))).toEqual([
      { archivo: null, antes: 'Perro.\nGato.', ahora: 'Una mesa larga.' },
    ])
  })
  it('si cambió solo una marca o un enlace, se ve con ella; espacios y renglones en blanco no cuentan', () => {
    expect(queCambio(de('Ver [Mapas](a.md).'), de('Ver [Mapas](b.md).'))).toEqual([
      { archivo: null, antes: 'Ver [Mapas](a.md).', ahora: 'Ver [Mapas](b.md).' },
    ])
    expect(queCambio(de('Uno.\nDos.\n'), de('\uFEFFUno.  \r\n\r\nDos.\r\n'))).toEqual([])
  })
  it('una entera nueva o borrada, y los estilos con el nombre de su archivo', () => {
    expect(queCambio(new Map(), de('# Hola\n\nQué tal.'))).toEqual([
      { archivo: null, antes: null, ahora: 'Hola\nQué tal.' },
    ])
    const css = (c: string) => new Map([...de('# E', 'diseno/e.md'), ['diseno/e/papel.css', c]])
    expect(queCambio(css(':root {\n  --a: 1;\n}'), css(':root {\n  --a: 2;\n}'))).toEqual([
      { archivo: 'papel.css', antes: '  --a: 1;', ahora: '  --a: 2;' },
    ])
  })
  it('las marcas se sacan sin comerse el texto', () => {
    expect(enLimpio('## 1. Dos * tres')).toBe('1. Dos * tres')
    expect(enLimpio('- [x] Ver `a.md` y [esto](https://x.y)')).toBe('Ver a.md y esto')
    expect(enLimpio('| **a** | b |')).toBe('a · b')
  })
  it('dos textos enormes y del todo distintos no lo cuelgan', () => {
    const largo = (p: string) => Array.from({ length: 4000 }, (_, i) => `${p} ${i}`).join('\n')
    expect(queCambio(de(largo('uno')), de(largo('dos')))).toHaveLength(1)
  })
})

describe('en qué se distinguen', () => {
  const base = 'Tarda 2 segundos.\nVa en listas cortas.\nCon menos movimiento nada gira.\nSobra esto.\n'
  it('dice quién cambió cada cosa', () => {
    const tuya =
      'Tarda 3 segundos.\nVa en listas cortas.\nCon menos movimiento nada late ni gira.\nMi propio agregado.\n'
    const nueva =
      'Tarda 2 segundos.\nVa en listas cortas de hasta ocho.\nCon menos movimiento nada parpadea.\nSobra esto.\nUna cosa nueva al final de todo.\n'
    const r = enQueSeDistinguen(R, de(tuya), de(nueva), de(base))
    expect(r.dosTextos).toBe(false)
    expect(r.pares.map((p) => [p.titulo, p.de])).toEqual([
      ['Lo cambiaste tú', 'tuya'],
      ['Cambió en la nueva', 'nueva'],
      ['Cambió en las dos', 'dos'],
      ['Cambió en las dos', 'dos'],
    ])
  })
  it('lo que sacó cada una', () => {
    const r = enQueSeDistinguen(
      R,
      de('Va en listas cortas.\nQueda.\nSobra esto.'),
      de('Tarda 2 segundos.\nVa en listas cortas.\nQueda.'),
      de('Tarda 2 segundos.\nVa en listas cortas.\nQueda.\nSobra esto.'),
    )
    expect(r.pares.map((p) => p.titulo)).toEqual(['Lo sacaste tú', 'La nueva lo saca'])
  })
  it('dos con el mismo nombre: cómo empieza cada una; si dicen casi lo mismo, se comparan', () => {
    const una = '# A\n\n**Resumen:** los que probé.\n**Clase:** guía\n\nTres que anduvieron.\n'
    const otra = '# B\n\n**Resumen:** seis para elegir.\n**Clase:** catálogo\n\nCada uno con su ficha.\n'
    const r = enQueSeDistinguen(R, de(una), de(otra), null)
    expect(r.dosTextos).toBe(true)
    expect(r.pares).toMatchObject([
      { tuya: 'los que probé.\nTres que anduvieron.', nueva: 'seis para elegir.\nCada uno con su ficha.' },
    ])
    expect(enQueSeDistinguen(R, de(una), de(`${una}Más.\n`), null)).toMatchObject({
      dosTextos: false,
      pares: [{ titulo: 'Solo está en la nueva', nueva: 'Más.' }],
    })
  })
})

describe('cómo se dice', () => {
  const hoy = new Date(2026, 11, 30, 20, 0)
  const en = (...x: [number, number, number, number, number]) => new Date(...x).toISOString()
  it('cuándo', () => {
    expect(cuandoCambio(en(2026, 11, 30, 9, 2), hoy)).toBe('hoy, 9:02')
    expect(deCuando(en(2026, 11, 29, 11, 5), hoy)).toBe('de ayer, 11:05')
    expect(deCuando(en(2026, 11, 26, 9, 0), hoy)).toBe('del 26 dic, 9:00')
    expect(cuandoCambio(en(2025, 11, 26, 9, 0), hoy)).toBe('26 dic 2025, 9:00')
    expect(diaDeCambio(en(2026, 11, 30, 9, 2), hoy)).toBe('Hoy')
    expect(diaDeCambio(en(2026, 11, 26, 9, 0), hoy)).toBe('26 de diciembre')
    expect(cuandoCambio('cualquiera', hoy)).toBe('sin fecha')
  })
  it('qué se hizo y quién', () => {
    const c = (x: Partial<CambioVisto>) =>
      fraseDeCambio({ proyecto: null, version: null, ...x } as CambioVisto, hoy)
    expect(c({ de: 'ia', que: 'corregida', proyecto: 'Alfa' })).toBe('La corrigió la IA de Alfa')
    expect(c({ de: 'ia', que: 'sumada', proyecto: 'Beta' })).toBe('Entrada nueva, de la IA de Beta')
    expect(c({ de: 'a-mano', que: 'corregida' })).toBe('Editada a mano, fuera de Iridium')
    expect(c({ de: 'usuario', que: 'borrada' })).toBe('La borraste tú')
    expect(c({ de: 'usuario', que: 'volvio', version: en(2026, 11, 20, 8, 30) })).toBe(
      'Volviste a la versión del 20 dic, 8:30',
    )
    expect(c({ de: 'publicada', que: 'corregida' })).toBe('Puesta al día con la biblioteca publicada')
  })
  it('una sin probar lo dice en la lista', () => {
    const e = { clase: 'guía', para: 'juego', seAplica: null, revisada: null } as never
    const con = (fuente: string) => detalleDeEntrada({ ...(e as object), fuente } as never, hoy)
    expect(con('https://x.y, licencia MIT · sin probar')).toBe('guía · juego · sin probar')
    expect(con('propia')).toBe('guía · juego')
  })
  it('el pedido de juntarlas dice de qué entrada es y dónde está cada una', () => {
    const c = citaJuntar({ ruta: R, titulo: 'Los mapas' })
    expect(c.nombre).toContain('Los mapas')
    expect(c.texto).toContain(`.iridium/nuevas/${R}`)
    expect(c.texto).toContain('biblioteca_guardar')
  })
})

describe('los que llegaron juntos', () => {
  const c = (id: string, x: Partial<CambioBiblioteca>): CambioBiblioteca => ({
    id,
    fecha: '2026-12-26T09:00:00.000Z',
    entrada: `juegos/${id}.md`,
    de: 'publicada',
    antes: null,
    despues: {},
    ...x,
  })
  const ids = (g: CambioBiblioteca[][]) => g.map((x) => x.map((y) => y.id).join(''))
  it('por su dato; sin él, los que se anotaron seguidos; la llegada de la primera no es un cambio', () => {
    const cambios = [
      c('a', {}),
      c('b', { fecha: '2026-12-26T09:00:01.000Z' }),
      c('c', { fecha: '2026-12-27T09:00:00.000Z', antes: {} }),
      c('d', { de: 'ia' }),
      c('e', { junto: '1', antes: {} }),
      c('f', { junto: '1' }),
      c('g', { junto: '2', antes: {} }),
    ]
    expect(ids(juntos(cambios))).toEqual(['ab', 'c', 'd', 'ef', 'g'])
    expect(ids(sinLaLlegada(juntos(cambios)))).toEqual(['c', 'd', 'ef', 'g'])
    expect(sinLaLlegada(juntos([c('d', { de: 'ia' })]))).toHaveLength(1)
    expect(sinLaLlegada([])).toEqual([])
  })
})

// ---------- El que escribe ----------

let base: string
let semilla: string
let carpeta: string
const MAPAS = 'juegos/mapas.md'
const ESTILOS = 'diseno/estilos.md'
const UNA: Record<string, string> = {
  [MAPAS]: '# Mapas\n\nUno.\n',
  'juegos/mundos.md': '# Mundos\n\nVer [Mapas](juegos/mapas.md).\n',
  [ESTILOS]: '# Estilos\n\n`diseno/estilos/papel.css`\n',
  'diseno/estilos/papel.css': ':root { --a: 1; }\n',
}
const DOS = { ...UNA, [MAPAS]: '# Mapas\n\nDos.\n' }

async function sembrar(archivos: Record<string, string>, dia: number) {
  await rm(semilla, { recursive: true, force: true })
  for (const [ruta, texto] of Object.entries(archivos)) {
    await mkdir(dirname(join(semilla, ruta)), { recursive: true })
    await writeFile(join(semilla, ruta), texto)
  }
  const huellas = Object.fromEntries(Object.entries(archivos).map(([r, t]) => [r, huellaDe(t)]))
  await writeFile(
    join(semilla, 'biblioteca.json'),
    JSON.stringify({ formato: 1, publicada: `2026-12-${dia}T10:00:00.000Z`, archivos: huellas }),
  )
}
const nuevo = () => new CarpetaBiblioteca({ semilla, registrar: () => {} })
const para = (escritor = nuevo()): ParaCambios => ({
  escritor,
  carpeta,
  fijas: new Set(['juegos/mundos.md']),
})
const poner = (ruta: string, texto: string) => writeFile(join(carpeta, ruta), texto)
async function foto(raiz = carpeta): Promise<Record<string, string>> {
  const r: Record<string, string> = {}
  for (const e of await readdir(raiz, { withFileTypes: true, recursive: true })) {
    if (!e.isFile()) continue
    const ruta = join(e.parentPath, e.name)
    r[ruta.slice(raiz.length + 1).replaceAll('\\', '/')] = await readFile(ruta, 'utf8')
  }
  return r
}
const entradas = async () =>
  Object.fromEntries(Object.entries(await foto()).filter(([r]) => !r.startsWith('.iridium/')))
const espera = async () => Object.keys(await foto()).filter((r) => r.startsWith('.iridium/nuevas/'))
const ultimoDe = async (ruta: string) =>
  (await nuevo().cambios(carpeta)).findLast((c) => c.entrada === ruta)?.id ?? ''
const porLaIa = async (ruta: string, texto: string) => {
  const hay = (await entradas())[ruta]
  const r = await nuevo().guardar(carpeta, {
    ruta,
    texto,
    huella: hay === undefined ? null : huellaDe(hay),
    de: 'ia',
    proyecto: 'Alfa',
    porque: 'se entendía al revés',
  })
  expect(r.tipo).toBe('ok')
}

beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-pl29-'))
  semilla = join(base, 'semilla')
  carpeta = join(base, 'Iridium', 'Biblioteca')
  await sembrar(UNA, 20)
  await nuevo().abrir(carpeta)
})
afterEach(() => rm(base, { recursive: true, force: true, maxRetries: 5 }))

describe('Cambios y las versiones', () => {
  const titulos = new Map([
    [MAPAS, 'Mapas'],
    [ESTILOS, 'Estilos'],
    ['juegos/mundos.md', 'Mundos'],
  ])
  it('recién llegada no hay cambios; después, cada uno con quién, desde dónde y por qué, y solo el último se vuelve', async () => {
    expect(await leerCambiosVista(para(), titulos)).toEqual({ renglones: [], esperan: [] })
    await porLaIa(MAPAS, '# Mapas\n\nDos.\n')
    await porLaIa(MAPAS, '# Mapas\n\nTres.\n')
    await porLaIa('juegos/nueva.md', '# Nueva\n')
    const { renglones } = await leerCambiosVista(para(), titulos)
    expect(
      renglones.map((r) => r.cambios.map((c) => [c.titulo, c.que, c.ultimo, c.proyecto, c.porque])),
    ).toEqual([
      [['Nueva', 'sumada', true, 'Alfa', 'se entendía al revés']],
      [['Mapas', 'corregida', true, 'Alfa', 'se entendía al revés']],
      [['Mapas', 'corregida', false, 'Alfa', 'se entendía al revés']],
    ])
    expect(await leerQueCambio(para(), renglones[1]?.id ?? '')).toEqual([
      { archivo: null, antes: 'Dos.', ahora: 'Tres.' },
    ])
    expect(await leerQueCambio(para(), 'no-hay')).toBeNull()
  })
  it('volver a la anterior y deshacerlo; la versión dice de cuándo es', async () => {
    const primera = (await nuevo().cambios(carpeta)).find((c) => c.entrada === MAPAS)
    await porLaIa(MAPAS, '# Mapas\n\nDos.\n')
    const suyo = await ultimoDe(MAPAS)
    const r = await volverA(para(), suyo, 'antes', suyo)
    expect(r).toEqual({ tipo: 'ok', cambio: await ultimoDe(MAPAS), version: primera?.fecha })
    expect(await entradas()).toEqual(UNA)
    const id = r.tipo === 'ok' ? (r.cambio ?? '') : ''
    expect(await volverA(para(), id, 'antes', id)).toMatchObject({ tipo: 'ok' })
    expect((await entradas())[MAPAS]).toBe('# Mapas\n\nDos.\n')
    const { versiones } = await leerVersiones(para(), MAPAS)
    expect(versiones.map((v) => [v.que, v.deAhora, v.igual, v.primera])).toEqual([
      ['volvio', true, false, false],
      ['volvio', false, false, false],
      ['corregida', false, true, false],
      ['sumada', false, false, true],
    ])
    expect(versiones[1]?.version).toBe(primera?.fecha)
  })
  it('si entró otro cambio después del que se veía, volver, borrar y elegir no tocan nada', async () => {
    await porLaIa(MAPAS, '# Mapas\n\nDos.\n')
    const visto = await ultimoDe(MAPAS)
    await porLaIa(MAPAS, '# Mapas\n\nDe otra IA.\n')
    const antes = await foto()
    expect(await volverA(para(), visto, 'antes', visto)).toEqual({ tipo: 'cambio' })
    expect(await borrarEntrada(para(), MAPAS, visto, ['juegos/mundos.md'])).toEqual({ tipo: 'cambio' })
    expect(await foto()).toEqual(antes)
    // A mano, y sin que Iridium lo hubiera notado todavía, tampoco.
    const ahora = await ultimoDe(MAPAS)
    await poner(MAPAS, 'A mano.\n')
    expect(await volverA(para(), ahora, 'antes', ahora)).toEqual({ tipo: 'cambio' })
    expect((await entradas())[MAPAS]).toBe('A mano.\n')
  })
  it('borrar pregunta si otras la nombran, y vuelve a preguntar si apareció otra; una del framework, nunca', async () => {
    const id = await ultimoDe(MAPAS)
    expect(await borrarEntrada(para(), MAPAS, id, [])).toEqual({
      tipo: 'nombrada',
      por: [{ ruta: 'juegos/mundos.md', titulo: 'Mundos' }],
    })
    await porLaIa('juegos/otra.md', '# Otra\n\nVer `juegos/mapas.md`.\n')
    expect(await borrarEntrada(para(), MAPAS, id, ['juegos/mundos.md'])).toMatchObject({
      tipo: 'nombrada',
      por: [{ titulo: 'Mundos' }, { titulo: 'Otra' }],
    })
    expect((await entradas())[MAPAS]).toBe(UNA[MAPAS])
    expect(
      await borrarEntrada(para(), 'juegos/mundos.md', await ultimoDe('juegos/mundos.md'), []),
    ).toMatchObject({
      tipo: 'error',
    })
    const r = await borrarEntrada(para(), MAPAS, id, ['juegos/mundos.md', 'juegos/otra.md'])
    expect(r).toMatchObject({ tipo: 'ok' })
    expect(await entradas()).not.toHaveProperty(MAPAS)
    // Sus versiones siguen, con su título, y se recupera.
    const { titulo, versiones } = await leerVersiones(para(), MAPAS)
    expect([titulo, versiones[0]?.que, versiones[0]?.deAhora]).toEqual(['Mapas', 'borrada', false])
    const vista = await leerCambiosVista(para(), new Map())
    expect(vista.renglones[0]?.cambios[0]).toMatchObject({ titulo: 'Mapas', que: 'borrada' })
    const borrado = versiones[0]?.id ?? ''
    await volverA(para(), borrado, 'antes', borrado)
    expect((await entradas())[MAPAS]).toBe(UNA[MAPAS])
    expect((await leerVersiones(para(), MAPAS)).versiones[0]?.que).toBe('recuperada')
  })
  it('con sus archivos: borrar y volver una con estilos', async () => {
    const id = await ultimoDe(ESTILOS)
    await borrarEntrada(para(), ESTILOS, id, [])
    expect(Object.keys(await entradas())).toEqual(['juegos/mapas.md', 'juegos/mundos.md'])
    const borrado = await ultimoDe(ESTILOS)
    await volverA(para(), borrado, 'antes', borrado)
    expect(await entradas()).toEqual(UNA)
  })
  it('lo que llega con otra publicada va junto', async () => {
    await sembrar({ ...DOS, 'juegos/mas.md': '# Más\n' }, 21)
    await nuevo().abrir(carpeta)
    const { renglones } = await leerCambiosVista(para(), titulos)
    expect(renglones.map((r) => r.cambios.map((c) => c.que))).toEqual([['corregida', 'sumada']])
  })
})

describe('una versión nueva de algo que tocaste', () => {
  const MIA = '# Mapas\n\nMía.\n'
  const vista = () => leerCambiosVista(para(), new Map([[MAPAS, 'Mapas']]))
  const elegir = async (cual: 'mia' | 'nueva') => {
    const v = await leerVersionNueva(para(), MAPAS)
    if (v.tipo !== 'ok') throw new Error('no espera')
    return elegirVersion(para(), MAPAS, cual, await ultimoDe(MAPAS), v.huella)
  }
  beforeEach(async () => {
    await porLaIa(MAPAS, MIA)
    await sembrar(DOS, 21)
    await nuevo().abrir(carpeta)
  })
  it('espera, con en qué se distinguen', async () => {
    expect((await vista()).esperan).toEqual([
      { ruta: MAPAS, titulo: 'Mapas', fecha: '2026-12-21T10:00:00.000Z' },
    ])
    expect(await leerVersionNueva(para(), MAPAS)).toMatchObject({
      laSumaste: false,
      pares: [{ titulo: 'Cambió en las dos', tuya: 'Mía.', nueva: 'Dos.' }],
    })
    expect(await leerVersionNueva(para(), ESTILOS)).toEqual({ tipo: 'no' })
  })
  it('quedarse con la mía: no avisa al reabrir con la misma, sí con otra; y se deshace', async () => {
    const antes = await foto()
    expect(await elegir('mia')).toEqual({ tipo: 'ok', cambio: null, version: null })
    await nuevo().abrir(carpeta)
    expect(await espera()).toEqual([])
    expect((await entradas())[MAPAS]).toBe(MIA)
    expect(await deshacerEleccion(para(), MAPAS, await ultimoDe(MAPAS))).toMatchObject({ tipo: 'ok' })
    const { '.iridium/elegidas.json': _, ...despues } = await foto()
    for (const [r, t] of Object.entries(antes)) expect(despues[r], r).toBe(t)
    await elegir('mia')
    await sembrar({ ...DOS, [MAPAS]: '# Mapas\n\nTres.\n' }, 22)
    await nuevo().abrir(carpeta)
    expect((await vista()).esperan).toHaveLength(1)
    expect(await deshacerEleccion(para(), MAPAS, await ultimoDe(MAPAS))).toMatchObject({ tipo: 'error' })
  })
  it('usar la nueva: entra como un cambio tuyo, la tuya queda en sus versiones, y se deshace', async () => {
    const r = await elegir('nueva')
    expect(r).toMatchObject({ tipo: 'ok', cambio: await ultimoDe(MAPAS) })
    expect(await entradas()).toEqual(DOS)
    expect((await vista()).renglones[0]?.cambios[0]).toMatchObject({ de: 'usuario', que: 'usa-nueva' })
    // Es la publicada: la que siga entra sola.
    expect(await deshacerEleccion(para(), MAPAS, await ultimoDe(MAPAS))).toMatchObject({ tipo: 'ok' })
    expect((await entradas())[MAPAS]).toBe(MIA)
    await nuevo().abrir(carpeta)
    expect(await espera()).toEqual([`.iridium/nuevas/${MAPAS}`])
    await elegir('nueva')
    await sembrar({ ...DOS, [MAPAS]: '# Mapas\n\nTres.\n' }, 22)
    await nuevo().abrir(carpeta)
    expect((await entradas())[MAPAS]).toBe('# Mapas\n\nTres.\n')
  })
  it('si una IA la cambió mientras la mirabas, o la que espera ya es otra, no se elige nada', async () => {
    const v = await leerVersionNueva(para(), MAPAS)
    const visto = await ultimoDe(MAPAS)
    await porLaIa(MAPAS, '# Mapas\n\nDe otra IA.\n')
    const huella = v.tipo === 'ok' ? v.huella : ''
    const antes = await foto()
    expect(await elegirVersion(para(), MAPAS, 'nueva', visto, huella)).toEqual({ tipo: 'cambio' })
    expect(await elegirVersion(para(), MAPAS, 'mia', await ultimoDe(MAPAS), 'otra')).toEqual({
      tipo: 'cambio',
    })
    expect(await foto()).toEqual(antes)
  })
  it('después de usar la nueva, deshacer no pisa lo que una IA cambió', async () => {
    const r = await elegir('nueva')
    await porLaIa(MAPAS, '# Mapas\n\nDe otra IA.\n')
    const id = r.tipo === 'ok' ? r.cambio : null
    expect(await deshacerEleccion(para(), MAPAS, id)).toEqual({ tipo: 'cambio' })
    expect((await entradas())[MAPAS]).toBe('# Mapas\n\nDe otra IA.\n')
  })
  it('la de una borrada no espera, y la sumada por los dos lados lo dice', async () => {
    await porLaIa('juegos/par.md', '# La mía\n\nPropia.\n')
    await sembrar({ ...DOS, 'juegos/par.md': '# La otra\n\nPublicada.\n' }, 22)
    await nuevo().abrir(carpeta)
    expect(await leerVersionNueva(para(), 'juegos/par.md')).toMatchObject({
      laSumaste: true,
      dosTextos: true,
    })
    await borrarEntrada(para(), MAPAS, await ultimoDe(MAPAS), ['juegos/mundos.md'])
    expect((await leerCambiosVista(para(), new Map([['juegos/par.md', 'P']]))).esperan).toMatchObject([
      { ruta: 'juegos/par.md' },
    ])
  })
  it('dos a la vez: elegir y una IA que corrige; una de las dos entra y la otra se entera', async () => {
    const v = await leerVersionNueva(para(), MAPAS)
    const visto = await ultimoDe(MAPAS)
    const [a, b] = await Promise.all([
      elegirVersion(para(), MAPAS, 'nueva', visto, v.tipo === 'ok' ? v.huella : ''),
      nuevo().guardar(carpeta, { ruta: MAPAS, texto: 'IA.\n', huella: huellaDe(MIA), de: 'ia' }),
    ])
    expect([a.tipo, b.tipo].sort()).toEqual(['cambio', 'ok'])
    expect((await entradas())[MAPAS]).toBe(a.tipo === 'ok' ? DOS[MAPAS] : 'IA.\n')
  })
})

describe('un corte a la mitad', () => {
  /** Los pasos de adentro donde se puede cortar la luz: cada escritura y cada borrado del cambio. */
  const casos: [string, (p: ParaCambios) => Promise<unknown>][] = [
    ['volver', async (p) => volverA(p, await ultimoDe(MAPAS), 'antes', await ultimoDe(MAPAS))],
    ['borrar', async (p) => borrarEntrada(p, ESTILOS, await ultimoDe(ESTILOS), [])],
    [
      'quedarse con la mía',
      async (p) => {
        const v = await leerVersionNueva(p, MAPAS)
        return elegirVersion(p, MAPAS, 'mia', await ultimoDe(MAPAS), v.tipo === 'ok' ? v.huella : '')
      },
    ],
    [
      'usar la nueva',
      async (p) => {
        const v = await leerVersionNueva(p, MAPAS)
        return elegirVersion(p, MAPAS, 'nueva', await ultimoDe(MAPAS), v.tipo === 'ok' ? v.huella : '')
      },
    ],
  ]
  /** Sin fechas ni números al azar, para comparar. */
  const comparable = async () => {
    const f = await foto()
    const cambios = (f['.iridium/cambios.jsonl'] ?? '')
      .split('\n')
      .filter(Boolean)
      .map((l) => ({ ...JSON.parse(l), id: '', fecha: '', junto: '', version: '' }))
    return { ...f, '.iridium/cambios.jsonl': cambios }
  }
  for (const [nombre, hacer] of [...casos, ['deshacer', null] as const])
    it(`${nombre}: con el cambio escrito y sin aplicar, o aplicado a medias, al abrir se termina`, async () => {
      await porLaIa(MAPAS, '# Mapas\n\nMía.\n')
      await sembrar(DOS, 21)
      await nuevo().abrir(carpeta)
      const correr = hacer ?? (async (p: ParaCambios) => deshacerEleccion(p, MAPAS, await ultimoDe(MAPAS)))
      if (!hacer) await casos[3]?.[1](para())
      const copia = join(base, 'copia')
      await cp(carpeta, copia, { recursive: true })
      // Cómo queda si no se corta.
      await correr(para())
      const escritas = await entradas()
      await nuevo().abrir(carpeta)
      const entero = await comparable()
      await rm(carpeta, { recursive: true })
      await cp(copia, carpeta, { recursive: true })
      // Se corta justo antes de aplicar.
      const cortado = nuevo() as unknown as { aplicar: () => Promise<never> }
      cortado.aplicar = async () => {
        throw new Error('corte')
      }
      expect(await correr(para(cortado as unknown as CarpetaBiblioteca))).toMatchObject({ tipo: 'error' })
      await cp(join(carpeta, '.iridium', 'pendiente'), join(base, 'pendiente'), { recursive: true })
      await cp(carpeta, join(base, 'cortada'), { recursive: true })
      await nuevo().abrir(carpeta)
      expect(await comparable()).toEqual(entero)
      // Aplicado entero y sin haber sacado lo pendiente: repetirlo no cambia nada.
      await cp(join(base, 'pendiente'), join(carpeta, '.iridium', 'pendiente'), { recursive: true })
      await nuevo().abrir(carpeta)
      expect(await comparable()).toEqual(entero)
      // Con las entradas ya escritas y lo demás no.
      await rm(carpeta, { recursive: true })
      await cp(join(base, 'cortada'), carpeta, { recursive: true })
      for (const r of Object.keys(await entradas())) if (!(r in escritas)) await rm(join(carpeta, r))
      for (const [r, t] of Object.entries(escritas)) await poner(r, t)
      await nuevo().abrir(carpeta)
      expect(await comparable()).toEqual(entero)
    })
  it('si se editó a mano justo al usar la nueva, queda lo editado y la nueva sigue esperando', async () => {
    await porLaIa(MAPAS, '# Mapas\n\nMía.\n')
    await sembrar(DOS, 21)
    await nuevo().abrir(carpeta)
    const b = nuevo() as unknown as { aplicar: (c: string) => Promise<unknown> }
    const aplicar = b.aplicar.bind(b)
    b.aplicar = async (c) => {
      await poner(MAPAS, 'A mano.\n')
      return aplicar(c)
    }
    expect(await casos[3]?.[1](para(b as unknown as CarpetaBiblioteca))).toEqual({ tipo: 'cambio' })
    expect((await entradas())[MAPAS]).toBe('A mano.\n')
    expect(await espera()).toEqual([`.iridium/nuevas/${MAPAS}`])
    await nuevo().abrir(carpeta)
    expect(await espera()).toEqual([`.iridium/nuevas/${MAPAS}`])
  })
})

it('las que nombra el framework salen de sus propios textos', async () => {
  const fijas = await entradasDelFramework(join(__dirname, '../recursos/plugins/iridium/skills'))
  expect(fijas).toContain('recetas/pruebas-sin-ventanas.md')
  expect(fijas).toContain('juegos/mapas.md')
  expect(fijas.has('juegos/niveles.md') || fijas.size > 10).toBe(true)
})
