// La Biblioteca que lleva una versión de Iridium al armarla (T-372, D-429, D-430; `definicion-biblioteca-aparte.md` ›
// Sacar la semilla): la última publicada que conoce esta PC o, si nunca publicó ni bajó ninguna, la de GitHub. Las
// entradas no están en el repositorio: el único original es la carpeta Biblioteca de la PC que publica. Lo usa
// `tools/armar-plugins.mjs`, que lo carga con Node solo.
import {
  abrirPublicada,
  FICHA_BIBLIOTECA,
  LARGO_FICHA,
  leerFichaPublicada,
  type ParaRepasar,
  type Publicada,
  TOPES_BIBLIOTECA,
  ZIP_BIBLIOTECA,
} from '../core/biblioteca-publicar.ts'
import { leerEntero, type Pedir, pedir } from './bajar.ts'
import { leerGuardada, paraLaVersion } from './biblioteca-guardada.ts'

const ESPERA_MS = 120_000

/** La de la última versión de Iridium en GitHub, comprobada entera. No se guarda en los datos de Iridium. */
export async function bajarDeGithub(repo: string, con: Pedir = fetch): Promise<Publicada> {
  const bajar = async (archivo: string, largo: number) =>
    leerEntero(
      await pedir(
        `https://github.com/${repo}/releases/latest/download/${archivo}`,
        'versiones',
        con,
        { 'Cache-Control': 'no-cache' },
        AbortSignal.timeout(ESPERA_MS),
      ),
      largo,
    )
  const ficha = leerFichaPublicada((await bajar(FICHA_BIBLIOTECA, LARGO_FICHA)).toString('utf8'))
  return abrirPublicada(ficha, await bajar(ZIP_BIBLIOTECA, TOPES_BIBLIOTECA.bytes))
}

/** La que va en lo que se arma. Sin ninguna, falla: una app sin Biblioteca no se arma. */
export async function paraElArmado(o: {
  /** Dónde queda guardada en esta PC (`infra/biblioteca-guardada.ts`). */
  carpeta: string
  /** `dueño/repo` de Iridium; se pide solo si hay que bajarla. */
  repo: () => string
  privado: ParaRepasar['privado']
  /** Las entradas que nombra el framework. */
  fijas: ReadonlySet<string>
  registrar: (t: string) => void
  pedir?: Pedir
}): Promise<{ publicada: Publicada; de: 'esta PC' | 'GitHub' }> {
  const guardada = await leerGuardada(o.carpeta)
  if (guardada) {
    // Las palabras que ya se publicaron no son el nombre de un proyecto.
    const comunes = [...guardada.archivos.values()].map((d) => d.toString('utf8')).join('\n')
    const publicada = await paraLaVersion({ ...o, comunes })
    if (publicada) return { publicada, de: 'esta PC' }
  }
  try {
    return { publicada: await bajarDeGithub(o.repo(), o.pedir), de: 'GitHub' }
  } catch (e) {
    throw new Error(
      `No hay ninguna Biblioteca publicada para armar Iridium: en esta PC no está (${o.carpeta}) y de GitHub no se pudo ` +
        `bajar (${e instanceof Error ? e.message : e}). Con internet, vuelve a armar; si nunca se publicó, Biblioteca › Publicar.`,
      { cause: e },
    )
  }
}
