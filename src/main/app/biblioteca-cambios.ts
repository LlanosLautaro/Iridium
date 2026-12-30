// Lo que cambió en la Biblioteca y las versiones de cada entrada, para la sección (PL-I29, T-372, D-447): lo que guarda
// `infra/biblioteca.ts` en `.iridium/`, dicho como lo muestra la pantalla; y lo que hace el usuario desde ahí (volver,
// borrar, elegir y deshacer), siempre con el único que escribe y diciendo qué se veía, para no pisar lo de una IA.
import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import type {
  CambiosBiblioteca,
  CambioVisto,
  HechoBiblioteca,
  QueCambio,
  TrozoCambio,
  VersionesDeEntrada,
  VersionNuevaBiblioteca,
} from '../../compartido/biblioteca'
import { AREAS, entradasNombradas, leerEntrada } from '../core/biblioteca'
import {
  type CambioBiblioteca,
  entradaDe,
  fechaDeLaAnterior,
  type Huellas,
  huellaDe,
  iguales,
  juntos,
  sinLaLlegada,
} from '../core/biblioteca-cambios'
import { enQueSeDistinguen, queCambio } from '../core/biblioteca-diferencias'
import type { CarpetaBiblioteca, ResultadoEscribir } from '../infra/biblioteca'

export interface ParaCambios {
  escritor: CarpetaBiblioteca
  /** La carpeta Biblioteca. */
  carpeta: string
  /** Las que nombra el framework: no se borran. */
  fijas: ReadonlySet<string>
}

/** Las entradas que nombra el framework (los `.md` de sus skills), por su ruta: si faltaran, no llevaría a nada. */
export async function entradasDelFramework(skills: string): Promise<ReadonlySet<string>> {
  const ruta = new RegExp(`(?<![\\w/-])(?:${AREAS.join('|')})/[\\w-]+\\.md(?![\\w-])`, 'g')
  const hijos = await readdir(skills, { withFileTypes: true, recursive: true }).catch(() => [])
  const textos = await Promise.all(
    hijos
      .filter((h) => h.isFile() && h.name.endsWith('.md'))
      .map((h) => readFile(join(h.parentPath, h.name), 'utf8').catch(() => '')),
  )
  return new Set(textos.flatMap((t) => t.match(ruta) ?? []))
}

const nombreDe = (ruta: string) => (ruta.split('/').pop() ?? ruta).replace(/\.md$/i, '')

function queSeHizo(c: CambioBiblioteca): QueCambio {
  if (!c.despues) return 'borrada'
  if (c.que === 'nueva') return 'usa-nueva'
  if (c.que === 'volver') return c.antes ? 'volvio' : 'recuperada'
  return c.antes ? 'corregida' : 'sumada'
}

/** Cada cambio como se muestra. */
function mostrador(
  p: ParaCambios,
  cambios: readonly CambioBiblioteca[],
  titulos: ReadonlyMap<string, string>,
) {
  const porEntrada = new Map<string, CambioBiblioteca[]>()
  for (const c of cambios) {
    const suyos = porEntrada.get(c.entrada)
    if (suyos) suyos.push(c)
    else porEntrada.set(c.entrada, [c])
  }
  return (c: CambioBiblioteca): CambioVisto => {
    const suyos = porEntrada.get(c.entrada) ?? []
    return {
      id: c.id,
      ruta: c.entrada,
      titulo: titulos.get(c.entrada) ?? nombreDe(c.entrada),
      fecha: c.fecha,
      de: c.de,
      que: queSeHizo(c),
      proyecto: c.proyecto ?? null,
      porque: c.porque ?? null,
      version: c.version ?? null,
      anterior: c.antes ? fechaDeLaAnterior(suyos, c) : null,
      ultimo: suyos.at(-1)?.id === c.id,
      fija: p.fijas.has(c.entrada),
    }
  }
}

/** El título de una que ya no está: el que tenía en lo último que se guardó de ella. */
async function tituloGuardado(p: ParaCambios, suyos: readonly CambioBiblioteca[]): Promise<string | null> {
  const ultimo = suyos.at(-1)
  const huella = (ultimo?.despues ?? ultimo?.antes)?.[ultimo?.entrada ?? '']
  if (!ultimo || !huella) return null
  const textos = await p.escritor.textos(p.carpeta, { [ultimo.entrada]: huella })
  return leerEntrada(textos?.get(ultimo.entrada) ?? '').titulo
}

/** Lo que cambió, lo último primero, y las que esperan. `titulos`: los de las entradas que hay. */
export async function leerCambiosVista(
  p: ParaCambios,
  titulos: ReadonlyMap<string, string>,
): Promise<CambiosBiblioteca> {
  const cambios = await p.escritor.cambios(p.carpeta)
  const grupos = sinLaLlegada(juntos(cambios))
  const todos = new Map(titulos)
  for (const ruta of new Set(grupos.flat().map((c) => c.entrada)))
    if (!todos.has(ruta)) {
      const suyo = await tituloGuardado(
        p,
        cambios.filter((c) => c.entrada === ruta),
      )
      if (suyo) todos.set(ruta, suyo)
    }
  const ver = mostrador(p, cambios, todos)
  const { publicada, textos } = await p.escritor.esperan(p.carpeta)
  return {
    renglones: grupos.reverse().map((g) => ({ id: g[0]?.id ?? '', cambios: g.map(ver) })),
    // La de una que borraste no espera nada: sigue borrada.
    esperan: [...new Set([...textos.keys()].map(entradaDe))]
      .filter((ruta) => titulos.has(ruta))
      .map((ruta) => ({ ruta, titulo: titulos.get(ruta) ?? nombreDe(ruta), fecha: publicada })),
  }
}

/** Las versiones de una entrada, lo último primero; también de una borrada. */
export async function leerVersiones(p: ParaCambios, ruta: string): Promise<VersionesDeEntrada> {
  const suyos = (await p.escritor.cambios(p.carpeta)).filter((c) => c.entrada === ruta)
  const titulo = (await tituloGuardado(p, suyos)) ?? nombreDe(ruta)
  const ver = mostrador(p, suyos, new Map([[ruta, titulo]]))
  const ahora = suyos.at(-1)
  return {
    titulo,
    fija: p.fijas.has(ruta),
    versiones: suyos
      .map((c, i) => ({
        ...ver(c),
        deAhora: c === ahora && c.despues !== null,
        igual: c !== ahora && c.despues !== null && iguales(c.despues, ahora?.despues),
        primera: i === 0,
      }))
      .reverse(),
  }
}

/** Lo que decía y lo que dice en un cambio; null si alguna de las dos versiones no está guardada. */
export async function leerQueCambio(p: ParaCambios, id: string): Promise<TrozoCambio[] | null> {
  const c = (await p.escritor.cambios(p.carpeta)).find((x) => x.id === id)
  if (!c) return null
  const [antes, ahora] = await Promise.all([
    p.escritor.textos(p.carpeta, c.antes),
    p.escritor.textos(p.carpeta, c.despues),
  ])
  return antes && ahora ? queCambio(antes, ahora) : null
}

const deEntrada = (textos: ReadonlyMap<string, string>, ruta: string) =>
  new Map([...textos].filter(([r]) => entradaDe(r) === ruta))
const huellasDe = (textos: ReadonlyMap<string, string>): Huellas =>
  Object.fromEntries([...textos].map(([r, t]) => [r, huellaDe(t)]))
/** Una sola marca para una entrada con sus archivos. */
const marcaDe = (h: Huellas) =>
  huellaDe(JSON.stringify(Object.entries(h).sort(([a], [b]) => (a < b ? -1 : 1))))

/** En qué se distinguen la tuya y la nueva que espera. */
export async function leerVersionNueva(p: ParaCambios, ruta: string): Promise<VersionNuevaBiblioteca> {
  const nueva = deEntrada((await p.escritor.esperan(p.carpeta)).textos, ruta)
  const suya = (await p.escritor.cambios(p.carpeta)).findLast((c) => c.entrada === ruta)
  const tuya = suya?.despues ? await p.escritor.textos(p.carpeta, suya.despues) : null
  if (!nueva.size || !tuya) return { tipo: 'no' }
  const base = await p.escritor.baseDe(p.carpeta, ruta)
  return {
    tipo: 'ok',
    ...enQueSeDistinguen(ruta, tuya, nueva, base ? await p.escritor.textos(p.carpeta, base) : null),
    laSumaste: base === null,
    huella: marcaDe(huellasDe(nueva)),
  }
}

// ---------- Lo que hace el usuario ----------

async function hecho(hacer: Promise<ResultadoEscribir>): Promise<HechoBiblioteca> {
  try {
    const r = await hacer
    if (r.tipo === 'ok') return { tipo: 'ok', cambio: r.cambio ?? null, version: r.version ?? null }
    return r.tipo === 'cambio' ? { tipo: 'cambio' } : r
  } catch (e) {
    return { tipo: 'error', texto: e instanceof Error ? e.message : String(e) }
  }
}

export function volverA(
  p: ParaCambios,
  id: string,
  a: 'antes' | 'despues',
  ultimo: string,
): Promise<HechoBiblioteca> {
  return hecho(p.escritor.volver(p.carpeta, id, a, ultimo))
}

/** Borra una entrada; si otras la nombran y no están en `aunque`, no la borra y dice cuáles son todas. */
export async function borrarEntrada(
  p: ParaCambios,
  ruta: string,
  ultimo: string | null,
  aunque: readonly string[],
): Promise<HechoBiblioteca> {
  if (p.fijas.has(ruta)) return { tipo: 'error', texto: 'el método de Iridium la usa, y no se borra' }
  let por: { ruta: string; titulo: string }[] = []
  const r = await hecho(
    p.escritor.borrar(p.carpeta, ruta, {
      ultimo,
      revisar: (hay) => {
        por = [...hay]
          .filter(([r, t]) => r !== ruta && r.endsWith('.md') && entradasNombradas(t).rutas.includes(ruta))
          .map(([r, t]) => ({ ruta: r, titulo: leerEntrada(t).titulo ?? nombreDe(r) }))
        return por.every((x) => aunque.includes(x.ruta)) ? null : 'otras la nombran'
      },
    }),
  )
  return r.tipo === 'error' && r.texto === 'otras la nombran' ? { tipo: 'nombrada', por } : r
}

export async function elegirVersion(
  p: ParaCambios,
  ruta: string,
  cual: 'mia' | 'nueva',
  ultimo: string | null,
  huella: string,
): Promise<HechoBiblioteca> {
  const nueva = huellasDe(deEntrada((await p.escritor.esperan(p.carpeta)).textos, ruta))
  // La que se miró ya no es la que espera: llegó otra.
  if (Object.keys(nueva).length && marcaDe(nueva) !== huella) return { tipo: 'cambio' }
  return hecho(p.escritor.elegir(p.carpeta, ruta, cual, { ultimo, nueva }))
}

export function deshacerEleccion(
  p: ParaCambios,
  ruta: string,
  ultimo: string | null,
): Promise<HechoBiblioteca> {
  return hecho(p.escritor.deshacerEleccion(p.carpeta, ruta, ultimo))
}
