// T-402: en la app hay un solo visor para ver algo en grande (`src/renderer/ui/Visor.tsx`). Falla si una pantalla abre
// sobre el velo, o en un diálogo, una imagen, una maqueta o un video por su cuenta: se usa `useVisor` o `SE_AGRANDA`.
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'

const RENDERER = join(__dirname, '../src/renderer')
const EL_VISOR = 'ui/Visor.tsx'

const SE_MIRA = /<(?:img|iframe|video|canvas|webview|MaquetaViva)\b/

function componentes(carpeta = RENDERER): string[] {
  return readdirSync(carpeta, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory()
      ? componentes(join(carpeta, e.name))
      : e.name.endsWith('.tsx')
        ? [join(carpeta, e.name)]
        : [],
  )
}

/** Desde un renglón hasta el que cierra con su misma sangría: el código va siempre formateado (Biome). */
function bloque(lineas: string[], desde: number): string {
  const sangria = /^ */.exec(lineas[desde] ?? '')?.[0] ?? ''
  const cierra = new RegExp(`^${sangria}(?:</|/>|\\}|\\))`)
  let hasta = desde + 1
  while (hasta < lineas.length && !cierra.test(lineas[hasta] ?? '')) hasta++
  return lineas.slice(desde, hasta + 1).join('\n')
}

/** Los cuadros de un archivo que muestran algo para mirar, ellos o una pieza del mismo archivo que usan. */
function visoresPropios(codigo: string): string[] {
  const lineas = codigo.replace(/\r\n/g, '\n').split('\n')
  const piezas = new Map<string, string>()
  lineas.forEach((l, i) => {
    const nombre = /^(?:export )?(?:function|const) ([A-Z]\w*)/.exec(l)?.[1]
    if (!nombre) return
    const fin = lineas.findIndex((x, n) => n > i && /^(?:\}|\))$/.test(x))
    piezas.set(nombre, lineas.slice(i, fin < 0 ? undefined : fin).join('\n'))
  })
  const mira = (texto: string, vistas = new Set<string>()): boolean =>
    SE_MIRA.test(texto) ||
    [...texto.matchAll(/<([A-Z]\w*)/g)].some(([, n = '']) => {
      const suya = piezas.get(n)
      if (!suya || vistas.has(n)) return false
      return mira(suya, vistas.add(n))
    })
  return lineas.flatMap((l, i) => {
    if (!/className=.*\bvelo\b|role="dialog"/.test(l)) return []
    // El elemento empieza en el renglón de su `<`, que puede estar más arriba.
    let desde = i
    while (desde > 0 && !/^\s*<[a-z]/.test(lineas[desde] ?? '')) desde--
    const inicio = lineas[desde] ?? ''
    // Con los atributos en varios renglones, lo de adentro empieza después del `>` solo.
    const sangria = /^ */.exec(inicio)?.[0] ?? ''
    const abre = inicio.trimEnd().endsWith('>')
      ? desde
      : lineas.findIndex((x, n) => n > desde && x === `${sangria}>`)
    return abre >= 0 && mira(bloque(lineas, abre)) ? [`${i + 1}: ${l.trim()}`] : []
  })
}

describe('un solo visor (T-402)', () => {
  it('ninguna pantalla muestra algo en grande por su cuenta', () => {
    const malos = componentes().flatMap((ruta) => {
      const suya = relative(RENDERER, ruta).replaceAll('\\', '/')
      if (suya === EL_VISOR) return []
      return visoresPropios(readFileSync(ruta, 'utf8')).map((x) => `${suya}:${x}`)
    })
    expect(malos, 'para ver en grande: `useVisor` (ui/Visor.tsx) o `SE_AGRANDA` (ui/seAgranda.ts)').toEqual(
      [],
    )
  })

  it('el zoom y la pieza del visor son solo del visor', () => {
    const usan = componentes().filter((r) =>
      /useZoom\(|className=.*["`' ]visor["`' $]/.test(readFileSync(r, 'utf8')),
    )
    expect(usan.map((r) => relative(RENDERER, r).replaceAll('\\', '/')).sort()).toEqual([
      EL_VISOR,
      'ui/zoomDelVisor.tsx',
    ])
  })

  it('reconoce los que había antes, también con la imagen en otra pieza', () => {
    const deLaTienda = `function CapturaGrande() {
  return (
    <div className="velo" onClick={cerrar}>
      <figure
        ref={cuadro}
        role="dialog"
      >
        <div className="imagen">{url && <img src={url} alt="" />}</div>
      </figure>
    </div>
  )
}`
    expect(visoresPropios(deLaTienda)).toHaveLength(2)
    const conPieza = `function Foto() {
  return <img src={url} alt="" />
}
function Grande() {
  return (
    <div className="velo">
      <Foto />
    </div>
  )
}`
    expect(visoresPropios(conPieza)).toHaveLength(1)
    const pregunta = `function Seguro() {
  return (
    <div className="velo capa-cuadro">
      <p>¿Eliminar?</p>
    </div>
  )
}
const otra = <img src={url} alt="" />`
    expect(visoresPropios(pregunta)).toEqual([])
  })
})
