// Qué de lo que comparten dos frentes no se puede mezclar (D-415). Un archivo lo dice su nombre (`noSeMezcla`); una
// carpeta, lo que tiene adentro: si la mayoría son niveles, modelos o texturas, va de a uno; si es código, no frena.
import { readdir } from 'node:fs/promises'
import { join } from 'node:path'
import { noSeMezcla } from '../core/toca'

/** Con esto alcanza para saber de qué es una carpeta sin recorrer un juego entero. */
const TOPE = 2000
const RECORDAR_MS = 5 * 60_000
const DE_PASO = new Set(['.git', 'node_modules', 'intermediate', 'deriveddatacache', 'saved', 'binaries'])

const sabidas = new Map<string, { cuando: number; pesada: Promise<boolean> }>()

async function mirarCarpeta(raiz: string): Promise<boolean> {
  let archivos = 0
  let pesados = 0
  const faltan = [raiz]
  while (faltan.length && archivos < TOPE) {
    const carpeta = faltan.shift() as string
    // Un archivo suelto o algo que todavía no existe: nada que recorrer.
    const hay = await readdir(carpeta, { withFileTypes: true }).catch(() => [])
    for (const x of hay) {
      if (x.isDirectory()) {
        if (!DE_PASO.has(x.name.toLowerCase())) faltan.push(join(carpeta, x.name))
      } else if (x.isFile()) {
        archivos++
        if (noSeMezcla(x.name)) pesados++
      }
    }
  }
  return pesados > 0 && pesados * 2 >= archivos
}

/** Si esa ruta del proyecto es de lo que va de a uno. */
export function vaDeAUno(proyecto: string, ruta: string, ahora = Date.now()): Promise<boolean> {
  if (noSeMezcla(ruta)) return Promise.resolve(true)
  const entera = join(proyecto, ruta)
  const k = entera.toLowerCase()
  const sabida = sabidas.get(k)
  if (sabida && ahora - sabida.cuando < RECORDAR_MS) return sabida.pesada
  const pesada = mirarCarpeta(entera)
  sabidas.set(k, { cuando: ahora, pesada })
  return pesada
}

/** Los frentes con solo los choques que frenan: los de algo que no se puede mezclar. */
export async function choquesQueFrenan<
  C extends { clave: string; en: string[] },
  F extends { choques: readonly C[] },
>(proyecto: string, frentes: readonly F[]): Promise<F[]> {
  return Promise.all(
    frentes.map(async (f) => {
      const choques: C[] = []
      for (const c of f.choques) {
        const van = await Promise.all(c.en.map((r) => vaDeAUno(proyecto, r)))
        const en = c.en.filter((_, i) => van[i])
        if (en.length) choques.push({ ...c, en })
      }
      return { ...f, choques }
    }),
  )
}
