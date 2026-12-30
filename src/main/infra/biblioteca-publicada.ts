// Bajar y subir la Biblioteca publicada (PL-I30, T-372, D-430; `definicion-biblioteca-aparte.md` › Qué va en el zip y
// Seguridad). Se baja de la última versión de Iridium en GitHub, sin sesión y con cada redirección revisada, como en la
// Tienda: primero `biblioteca.json` y, solo si es más nueva, el zip, que se comprueba entero antes de usarlo. Se sube
// solo con el clic en Publicar, con la sesión de git.
import { esDeAntes } from '../core/biblioteca-cambios'
import {
  abrirPublicada,
  FICHA_BIBLIOTECA,
  LARGO_FICHA,
  leerFichaPublicada,
  type Publicada,
  TOPES_BIBLIOTECA,
  textoDeFicha,
  ZIP_BIBLIOTECA,
} from '../core/biblioteca-publicar'
import { guardarPublicada, leerGuardada } from './biblioteca-guardada'
import type { ApiDeInstaladores, ArchivoDeVersion } from './instaladores-tienda'
import { leerEntero, motivoDe, type Pedir, pedir } from './tienda'

/** El zip pesa poco, pero la conexión puede ser mala. */
const ESPERA_ZIP_MS = 120_000

/** Lo que pasó al mirar GitHub. */
export type Mirada =
  | { tipo: 'nueva'; publicada: Publicada }
  | { tipo: 'igual' }
  /** Todavía no se publicó ninguna. */
  | { tipo: 'ninguna' }
  | { tipo: 'error'; motivo: string }

/** No se llegó a cambiar nada en GitHub (`a-medias: false`), o quedó una mitad y hay que volver a intentar. */
export class NoSubio extends Error {
  constructor(
    mensaje: string,
    readonly aMedias: boolean,
  ) {
    super(mensaje)
  }
}

export class BibliotecaPublicada {
  constructor(
    private readonly o: {
      /** Dónde queda guardada en esta PC (`infra/biblioteca-guardada.ts`). */
      carpeta: string
      /** `dueño/repo` de Iridium. */
      repo: string
      pedir?: Pedir
      api: ApiDeInstaladores
      registrar: (t: string) => void
      ahora?: () => Date
    },
  ) {}

  ahora(): Date {
    return this.o.ahora?.() ?? new Date()
  }

  guardada(): Promise<Publicada | null> {
    return leerGuardada(this.o.carpeta, this.o.registrar)
  }

  private async bajar(archivo: string, largo: number, espera?: number): Promise<Buffer> {
    const r = await pedir(
      `https://github.com/${this.o.repo}/releases/latest/download/${archivo}`,
      'versiones',
      this.o.pedir ?? fetch,
      { 'Cache-Control': 'no-cache' },
      ...(espera ? [AbortSignal.timeout(espera)] : []),
    )
    return leerEntero(r, largo)
  }

  /** Mira si en GitHub hay una más nueva que la guardada y, si la hay, la baja, la comprueba y la guarda. */
  async mirar(): Promise<Mirada> {
    const tiene = await this.guardada()
    try {
      const texto = (await this.bajar(FICHA_BIBLIOTECA, LARGO_FICHA)).toString('utf8')
      const ficha = leerFichaPublicada(texto)
      if (tiene && (ficha.huella === tiene.ficha.huella || esDeAntes(ficha, tiene.ficha)))
        return { tipo: 'igual' }
      const zip = await this.bajar(ZIP_BIBLIOTECA, TOPES_BIBLIOTECA.bytes, ESPERA_ZIP_MS)
      const publicada = abrirPublicada(ficha, zip)
      await guardarPublicada(this.o.carpeta, publicada)
      return { tipo: 'nueva', publicada }
    } catch (e) {
      const motivo = motivoDe(e)
      if (motivo === 'GitHub respondió 404') return { tipo: 'ninguna' }
      return { tipo: 'error', motivo }
    }
  }

  /**
   * Sube el zip y su ficha a la última versión, en lugar de los que tenía. Primero sube los dos al lado, con otro nombre:
   * si se corta ahí, en internet sigue lo de antes. Después los cambia, que son cuatro pedidos cortos. Si mientras tanto
   * salió otra versión de Iridium, se sube también a esa.
   */
  async subir(p: Publicada): Promise<void> {
    let hecha: string | null = null
    for (let vez = 0; vez < 3; vez++) {
      const v = await this.o.api.ultima().catch((e: unknown) => {
        throw new NoSubio(motivoDe(e), false)
      })
      if (!v) throw new NoSubio('Iridium todavía no tiene ninguna versión en GitHub', false)
      if (v.ref === hecha) break
      await subirBiblioteca(this.o.api, v, p)
      hecha = v.ref
    }
    await guardarPublicada(this.o.carpeta, p)
  }
}

const NUEVO = '.nuevo'
/** Un pedido corto que falla por la red se repite: a mitad del cambio es peor quedarse. */
async function conInsistencia<T>(hacer: () => Promise<T>): Promise<T> {
  for (let vez = 1; ; vez++)
    try {
      return await hacer()
    } catch (e) {
      if (vez === 3) throw e
      await new Promise((r) => setTimeout(r, 500 * vez))
    }
}

/** Cambia en una versión de GitHub el zip y la ficha por estos. */
export async function subirBiblioteca(
  api: Pick<ApiDeInstaladores, 'subir' | 'renombrar' | 'borrarArchivo'>,
  v: { ref: string; archivos: readonly ArchivoDeVersion[] },
  p: Publicada,
): Promise<void> {
  const buscar = (n: string) => v.archivos.find((a) => a.nombre === n)
  const nuevos: [string, ArchivoDeVersion][] = []
  try {
    for (const [nombre, datos] of [
      [ZIP_BIBLIOTECA, p.zip],
      [FICHA_BIBLIOTECA, textoDeFicha(p.ficha)],
    ] as const) {
      // Lo que dejó un corte de la vez anterior.
      const colgado = buscar(nombre + NUEVO)
      if (colgado) await api.borrarArchivo(v.ref, colgado)
      nuevos.push([nombre, await api.subir(v.ref, nombre + NUEVO, datos)])
    }
  } catch (e) {
    throw new NoSubio(motivoDe(e), false)
  }
  try {
    // Primero el zip: con la ficha vieja y el zip nuevo, quien lo baje ve que no coinciden y no toca nada.
    for (const [nombre, nuevo] of nuevos) {
      const viejo = buscar(nombre)
      if (viejo) await conInsistencia(() => api.borrarArchivo(v.ref, viejo))
      await conInsistencia(() => api.renombrar(v.ref, nuevo, nombre))
    }
  } catch (e) {
    throw new NoSubio(motivoDe(e), true)
  }
}
