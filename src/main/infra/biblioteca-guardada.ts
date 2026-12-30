// La última Biblioteca publicada que conoce esta PC (PL-I30, T-372): la que subió con Publicar o la que bajó. Está en los
// datos de Iridium, `biblioteca/publicada/` (`biblioteca.json` y `biblioteca.zip`, tal como están en GitHub), con la de
// antes al lado, en `anterior/`. De acá salen: contra qué se compara lo que cambió, el zip que lleva cada versión de
// Iridium y la carpeta Biblioteca si falta. Lo usan la app y `tools/`, que lo cargan con Node solo.
import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { AREAS } from '../core/biblioteca.ts'
import {
  abrirPublicada,
  FICHA_BIBLIOTECA,
  leerFichaPublicada,
  type ParaRepasar,
  type Publicada,
  repasarBiblioteca,
  textoDeFicha,
  ZIP_BIBLIOTECA,
} from '../core/biblioteca-publicar.ts'
import { borrarTodo, renombrar } from './fs-sin-asar.ts'

/** Su carpeta en los datos de Iridium. */
export const CARPETA_PUBLICADA = 'biblioteca'
const ULTIMA = 'publicada'
const NUEVA = 'nueva'
const ANTERIOR = 'anterior'

const noEsta = (e: unknown) => (e as NodeJS.ErrnoException).code === 'ENOENT'

async function leerDe(carpeta: string): Promise<Publicada | null> {
  try {
    const ficha = leerFichaPublicada(await readFile(join(carpeta, FICHA_BIBLIOTECA), 'utf8'))
    const zip = await readFile(join(carpeta, ZIP_BIBLIOTECA)).catch((e: unknown) => {
      throw noEsta(e) ? new Error('le falta su zip') : e
    })
    return abrirPublicada(ficha, zip)
  } catch (e) {
    if (noEsta(e)) return null
    throw e
  }
}

/** Las que hay, comprobadas, la última primero; una rota se dice y se saltea. */
async function lasQueHay(carpeta: string, registrar: (t: string) => void): Promise<Publicada[]> {
  const r: Publicada[] = []
  let falta = false
  // `nueva` entera es de un corte entre los dos cambios de nombre.
  for (const cual of [ULTIMA, NUEVA, ANTERIOR]) {
    const p = await leerDe(join(carpeta, cual)).catch((e: unknown) => {
      if (cual !== NUEVA)
        registrar(`Biblioteca publicada: la ${cual} no sirve — ${e instanceof Error ? e.message : e}`)
      return null
    })
    if (cual === ULTIMA)
      falta = p === null && !(await stat(join(carpeta, ULTIMA, FICHA_BIBLIOTECA)).catch(() => null))
    // Sin la última y con la de antes: alguien la borró. Sin ninguna, todavía no se publicó.
    if (cual === ANTERIOR && p && falta && !r.length)
      registrar(`Biblioteca publicada: la ${ULTIMA} no está; se usa la anterior`)
    if (p && !r.some((x) => x.ficha.huella === p.ficha.huella)) r.push(p)
  }
  return r
}

export async function leerGuardada(
  carpeta: string,
  registrar: (t: string) => void = () => {},
): Promise<Publicada | null> {
  return (await lasQueHay(carpeta, registrar))[0] ?? null
}

/** Pasa a ser la última; la que había queda como la anterior. Un corte deja una de las dos entera. */
export async function guardarPublicada(carpeta: string, p: Publicada): Promise<void> {
  const nueva = join(carpeta, NUEVA)
  await borrarTodo(nueva)
  await mkdir(nueva, { recursive: true })
  await writeFile(join(nueva, ZIP_BIBLIOTECA), p.zip, { flush: true })
  await writeFile(join(nueva, FICHA_BIBLIOTECA), textoDeFicha(p.ficha), { flush: true })
  const ultima = join(carpeta, ULTIMA)
  const anterior = await leerDe(ultima).catch(() => null)
  if (anterior && anterior.ficha.huella !== p.ficha.huella) {
    await borrarTodo(join(carpeta, ANTERIOR))
    await renombrar(ultima, join(carpeta, ANTERIOR))
  } else await borrarTodo(ultima)
  await renombrar(nueva, ultima)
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

/**
 * La que lleva una versión de Iridium (D-430): la última publicada, o la de antes si esa falta o no pasa el repaso. Sin
 * ninguna, null: la app sale con las entradas que trae. Lo que se dejó de lado, y por qué, se dice con `registrar`.
 */
export async function paraLaVersion(o: {
  carpeta: string
  privado: ParaRepasar['privado']
  comunes: string
  fijas: ReadonlySet<string>
  registrar: (t: string) => void
}): Promise<Publicada | null> {
  for (const p of await lasQueHay(o.carpeta, o.registrar)) {
    const textos = new Map([...p.archivos].map(([r, d]) => [r, d.toString('utf8')]))
    const hallados = await repasarBiblioteca({
      textos,
      privado: o.privado,
      comunes: o.comunes,
      fijas: new Set(),
      esperan: [],
      programas: p.ficha.archivos,
    })
    const frenan = hallados.filter((h) => h.frena)
    if (frenan.length) {
      o.registrar(
        `Biblioteca publicada: la del ${p.ficha.publicada} no pasa el repaso y no va — ${frenan.map((h) => `${h.sinDato.ruta} (${h.que.map((q) => q.texto).join('; ')})`).join(' · ')}`,
      )
      continue
    }
    // No frena: sacarla dejaría a la app con una más vieja todavía.
    const faltan = [...o.fijas].filter((r) => !textos.has(r))
    if (faltan.length)
      o.registrar(`Biblioteca publicada: el framework nombra ${faltan.join(', ')}, que no está en ella`)
    return p
  }
  o.registrar('Biblioteca publicada: no hay ninguna que sirva; la app sale con las entradas que trae')
  return null
}

/** Pone una publicada en lugar de la que trae una app armada (`resources/biblioteca`). */
export async function ponerEnLaApp(destino: string, p: Publicada): Promise<void> {
  await borrarTodo(destino)
  for (const [ruta, datos] of p.archivos) {
    const archivo = join(destino, ...ruta.split('/'))
    await mkdir(dirname(archivo), { recursive: true })
    await writeFile(archivo, datos)
  }
  await writeFile(join(destino, FICHA_BIBLIOTECA), textoDeFicha(p.ficha))
}
