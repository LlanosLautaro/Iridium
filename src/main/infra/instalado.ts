// Si a una carpeta le falta instalar lo que usa una orden (T-443): se mira antes de entrar en la fila de las pruebas, para
// no esperar una hora y terminar en «vitest no se reconoce». Solo avisa de lo que su `package.json` pide y no está: lo que
// no se entiende de una orden se deja pasar.
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { partesDeOrden } from '../core/cortas'

/** De qué paquete sale una herramienta que no se llama como él. */
const PAQUETE: Record<string, string[]> = {
  tsc: ['typescript'],
  playwright: ['@playwright/test', 'playwright'],
  biome: ['@biomejs/biome'],
}

/** Cómo se instala, por el archivo que dejó el instalador. */
const INSTALAR: [string, string][] = [
  ['pnpm-lock.yaml', 'pnpm install --frozen-lockfile'],
  ['yarn.lock', 'yarn install'],
  ['bun.lock', 'bun install'],
  ['bun.lockb', 'bun install'],
  ['package-lock.json', 'npm ci'],
]

export interface SinInstalar {
  /** Lo que se escribe en la orden: «vitest». */
  herramienta: string
  /** La carpeta del `package.json` que lo pide. */
  carpeta: string
  /** Con qué se instala ahí. */
  como: string
}

interface Paquete {
  scripts: Record<string, string>
  pide: Set<string>
}

async function paqueteDe(carpeta: string): Promise<Paquete | null> {
  try {
    const j = JSON.parse((await readFile(join(carpeta, 'package.json'), 'utf8')).replace(/^\uFEFF/, ''))
    return {
      scripts: j.scripts ?? {},
      pide: new Set([...Object.keys(j.dependencies ?? {}), ...Object.keys(j.devDependencies ?? {})]),
    }
  } catch {
    return null
  }
}

/** La carpeta y las de arriba: en un proyecto con partes, lo instalado puede estar en la raíz. */
function haciaArriba(carpeta: string): string[] {
  const salen: string[] = []
  for (let c = carpeta; ; c = dirname(c)) {
    salen.push(c)
    if (dirname(c) === c) return salen
  }
}

/** Lo que nombra una parte de la orden: una herramienta o un script del `package.json`. */
function queUsa(parte: string): string | null {
  const palabras = parte.split(/\s+/)
  const lanza = /^(?:pnpm|npm|yarn|npx|bunx)(?:\.cmd)?$/i.test(palabras[0] ?? '')
  const resto = lanza ? palabras.slice(1).filter((p) => !p.startsWith('-')) : palabras
  const primera = lanza && /^(?:exec|run|run-script)$/.test(resto[0] ?? '') ? resto[1] : resto[0]
  return primera && /^[\w@/:.-]+$/.test(primera) ? primera.replace(/\.cmd$/i, '') : null
}

async function falta(orden: string, desde: string, vistos: Set<string>): Promise<SinInstalar | null> {
  let carpeta = desde
  for (const parte of partesDeOrden(orden)) {
    const cd = /^cd\s+(?:\/d\s+)?"?([^"]+?)"?$/i.exec(parte)
    if (cd) {
      // Una carpeta con variables no se sabe cuál es.
      if (/[%$]/.test(cd[1] ?? '')) return null
      carpeta = resolve(carpeta, cd[1] ?? '.')
      continue
    }
    const usa = queUsa(parte)
    const p = usa ? await paqueteDe(carpeta) : null
    if (!usa || !p) continue
    const script = p.scripts[usa]
    if (script && /^(?:pnpm|npm|yarn)\b/i.test(parte)) {
      const k = `${carpeta}|${usa}`
      if (vistos.has(k)) continue
      vistos.add(k)
      const f = await falta(script, carpeta, vistos)
      if (f) return f
      continue
    }
    const paquete = (PAQUETE[usa] ?? [usa]).find((x) => p.pide.has(x))
    if (!paquete) continue
    const arriba = haciaArriba(carpeta)
    const esta = arriba.some(
      (c) =>
        existsSync(join(c, 'node_modules', paquete, 'package.json')) &&
        ['', '.cmd', '.exe'].some((x) => existsSync(join(c, 'node_modules', '.bin', `${usa}${x}`))),
    )
    if (esta) continue
    const como = arriba.flatMap((c) => INSTALAR.filter(([a]) => existsSync(join(c, a))))[0]?.[1]
    return { herramienta: usa, carpeta, como: como ?? 'npm install' }
  }
  return null
}

/** Lo primero que le falta instalar a `carpeta` para correr `orden`; null si no falta nada o no se sabe. */
export const sinInstalar = (orden: string, carpeta: string): Promise<SinInstalar | null> =>
  falta(orden, carpeta, new Set())
