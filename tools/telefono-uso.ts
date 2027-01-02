// De quién es el teléfono emulado (T-323): en la PC hay uno solo para todos los proyectos, y `uso.json`, al lado de él,
// dice qué carpeta lo tiene. Su hora es la última vez que se usó. Es la misma marca que pone la receta de la biblioteca
// `recetas/telefono-emulado.md` en los otros proyectos: si cambia acá, cambia allá.
import { existsSync, readFileSync, rmSync, statSync, utimesSync, writeFileSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'

const MINUTO = 60_000
/** Sin usarse este tiempo, el que lo pide se lo queda: una corrida cortada no lo deja tomado para siempre. */
const ABANDONADO = 60
/** Tomado pero apagado (una corrida que se cortó al prenderlo). */
const APAGADO = 10

const archivo = (carpeta: string) => join(carpeta, 'uso.json')

function dueno(carpeta: string): string | null {
  try {
    return String(JSON.parse(readFileSync(archivo(carpeta), 'utf8')).quien)
  } catch {
    return null
  }
}

function minutosSinUsar(carpeta: string): number {
  try {
    return (Date.now() - statSync(archivo(carpeta)).mtimeMs) / MINUTO
  } catch {
    return 0
  }
}

const ocupado = (carpeta: string) =>
  new Error(
    `El teléfono emulado lo está usando otro proyecto (última vez, hace ${Math.floor(minutosSinUsar(carpeta))} min): no lo uses ni lo apagues, prueba más tarde`,
  )

/** Toma el teléfono para `quien`, o falla si es de otro. `cortar` cierra el que quedó abandonado. */
export async function tomarUso(
  carpeta: string,
  quien: string,
  vivo: () => Promise<boolean>,
  cortar: () => Promise<void>,
): Promise<void> {
  await mkdir(carpeta, { recursive: true })
  for (let i = 0; i < 3; i++) {
    // Prendido sin que nadie lo anotara: es de otro, y desde ahora corre su hora.
    const de = !existsSync(archivo(carpeta)) && (await vivo()) ? '?' : quien
    try {
      const marca = JSON.stringify({ quien: de, desde: new Date().toISOString() })
      writeFileSync(archivo(carpeta), marca, { flag: 'wx' })
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== 'EEXIST') throw e
    }
    if (dueno(carpeta) === quien) return usar(carpeta, quien)
    const sinUsar = minutosSinUsar(carpeta)
    if (sinUsar < ABANDONADO && (sinUsar < APAGADO || (await vivo()))) break
    await cortar()
    rmSync(archivo(carpeta), { force: true })
  }
  throw ocupado(carpeta)
}

/** Antes de cada cosa que se le hace al teléfono: falla si es de otro y corre la hora si es de `quien`. */
export function usar(carpeta: string, quien: string): void {
  const de = dueno(carpeta)
  if (de === null) return
  if (de !== quien) throw ocupado(carpeta)
  utimesSync(archivo(carpeta), new Date(), new Date())
}

export function soltarUso(carpeta: string, quien: string): void {
  if (dueno(carpeta) === quien) rmSync(archivo(carpeta), { force: true })
}
