// Publicar sola (T-132): la app de uso diario sube a GitHub la versión que está usando, así la otra PC (las copias
// instaladas, D-171) recibe siempre lo mismo que usa el usuario, sin `pnpm publicar` a mano. Corre
// `tools/publicar.ts` suelto y escondido desde la carpeta del código; lo que escribe se suma a `release/publicar.log`.
// Cómo terminó lo deja en `release/publicar-resultado.json`: `VigiaPublicar` lo mira y avisa si no salió (T-412).
import { mkdir, readFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import {
  avisoDeNoSalio,
  type IntentoPublicar,
  MOTIVOS_NO_SALIO,
  porQueNoPublicar,
  type ResultadoPublicar,
  type VersionQueNoSalio,
} from '../../compartido/actualizar'
import { escribirAtomico } from './escritura'
import { lanzarSuelto } from './ventana-actualizando'

/**
 * El comando que publica `commit` si la app armada es la `version` en uso (D-198); las pruebas ponen otro
 * (IRIDIUM_PUBLICAR) para no subir nada.
 */
export function comandoPublicar(commit: string, version: string): string {
  return [
    'powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -Command',
    `"& node --experimental-strip-types tools/publicar.ts --commit ${commit} --version ${version} 2>&1 | Out-File -Append -Encoding utf8 release/publicar.log"`,
  ].join(' ')
}

async function leerIntento(archivo: string): Promise<IntentoPublicar | null> {
  try {
    const d = JSON.parse(await readFile(archivo, 'utf8'))
    return typeof d?.version === 'string' && typeof d?.fecha === 'number'
      ? {
          version: d.version,
          fecha: d.fecha,
          ...(d.avisa === true ? { avisa: true } : {}),
          ...(typeof d.visto === 'string' ? { visto: d.visto } : {}),
        }
      : null
  } catch {
    return null
  }
}

/**
 * Si corresponde (`debePublicar`), anota el intento en `archivo` y lanza la publicación. Devuelve si la lanzó.
 * @param codigo la carpeta del código de Iridium (la que tiene `tools` y `release`).
 */
export async function publicarSola(o: {
  codigo: string
  archivo: string
  version: string
  commit: string
  sinGuardar: boolean
  comando?: (commit: string, version: string) => string
  lanzar?: (comando: string, carpeta: string) => Promise<void>
  ahora?: number
  /** El registro del día: también por qué no se publica. */
  anotar?: (texto: string) => void
}): Promise<boolean> {
  const ahora = o.ahora ?? Date.now()
  const ultimo = await leerIntento(o.archivo)
  const motivo = porQueNoPublicar({
    version: o.version,
    commit: o.commit,
    sinGuardar: o.sinGuardar,
    ultimo,
    ahora,
  })
  if (motivo) {
    o.anotar?.(`Publicar: no manda ${o.version} (${motivo})`)
    return false
  }
  await mkdir(dirname(o.archivo), { recursive: true })
  const intento: IntentoPublicar = {
    version: o.version,
    fecha: ahora,
    avisa: true,
    ...(ultimo?.visto ? { visto: ultimo.visto } : {}),
  }
  await escribirAtomico(o.archivo, JSON.stringify(intento))
  await (o.lanzar ?? lanzarSuelto)((o.comando ?? comandoPublicar)(o.commit, o.version), o.codigo)
  return true
}

/** Cómo terminó la última publicación; null si no hay o está a medio escribir. */
export async function leerResultado(archivo: string): Promise<ResultadoPublicar | null> {
  try {
    const d = JSON.parse(await readFile(archivo, 'utf8'))
    if (typeof d?.version !== 'string' || typeof d?.fecha !== 'number') return null
    const n = d.noSalio
    const noSalio =
      typeof n?.version === 'string'
        ? { version: n.version, motivo: MOTIVOS_NO_SALIO.find((m) => m === n.motivo) ?? 'otro' }
        : null
    return { version: d.version, fecha: d.fecha, noSalio }
  } catch {
    return null
  }
}

/** Lo que puede tardar en armar lo que publica. No se sabe cuándo termina esa parte: pasado esto, no se la espera. */
const ARMA_PUBLICAR_MS = 10 * 60 * 1000

/** Mira si la última versión no pudo salir a GitHub, para avisarlo una vez por versión (T-412). */
export class VigiaPublicar {
  private actual: VersionQueNoSalio | null = null
  private reloj: ReturnType<typeof setInterval> | null = null
  private avisar: ((v: VersionQueNoSalio | null) => void) | null = null
  private fila: Promise<void> = Promise.resolve()
  private desde: number | null = null

  constructor(
    private readonly o: {
      /** `publicar.json`, en los datos de Iridium. */
      archivo: string
      /** `release/publicar-resultado.json`. */
      resultado: string
      cadaMs?: number
    },
  ) {}

  async ultima(): Promise<VersionQueNoSalio | null> {
    await this.mirar()
    return this.actual
  }

  /** Desde cuándo se publica la versión, mientras la arma; después solo sube, que no carga la PC (T-472). */
  get armando(): number | null {
    return this.desde !== null && Date.now() - this.desde < ARMA_PUBLICAR_MS ? this.desde : null
  }

  vigilar(alCambiar: (v: VersionQueNoSalio | null) => void): void {
    this.avisar = alCambiar
    void this.mirar()
    this.reloj = setInterval(() => void this.mirar(), this.o.cadaMs ?? 5000)
  }

  /** Se cerró el aviso: esa versión no se vuelve a avisar. */
  async visto(version: string): Promise<void> {
    const intento = (await leerIntento(this.o.archivo)) ?? { version, fecha: 0 }
    await mkdir(dirname(this.o.archivo), { recursive: true })
    await escribirAtomico(this.o.archivo, JSON.stringify({ ...intento, visto: version }))
    await this.mirar()
  }

  cerrar(): void {
    if (this.reloj) clearInterval(this.reloj)
    this.reloj = null
  }

  /** De a una: si no, la que leyó antes podía terminar después y volver a avisar lo ya cerrado (T-442). */
  private mirar(): Promise<void> {
    this.fila = this.fila.then(() => this.mirarAhora())
    return this.fila
  }

  private async mirarAhora(): Promise<void> {
    const intento = await leerIntento(this.o.archivo)
    const resultado = await leerResultado(this.o.resultado)
    this.desde = intento?.avisa && (resultado?.fecha ?? 0) < intento.fecha ? intento.fecha : null
    const v = avisoDeNoSalio({ intento, resultado, ahora: Date.now() })
    if (JSON.stringify(v) === JSON.stringify(this.actual)) return
    this.actual = v
    this.avisar?.(v)
  }
}
