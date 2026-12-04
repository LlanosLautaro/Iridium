// En paralelo, parte 3 (T-157, D-254): lo que se calcula sin tocar el disco: los números y las copias. El siguiente
// `Q-n`, `D-n` o `T-n` de un proyecto es el mayor entre lo ya dado y lo escrito en el proyecto y sus copias, más uno
// (`modulos/paralelo/diseno-tecnico.md` › Parte 3, punto 4; el script `iridium-numero` hace la misma cuenta); y de
// las copias, `copias.json` y si un frente puede ir en paralelo (puntos 1 y 8).

import type { PuedeParalelo } from '../../compartido/puente'

export type TipoNumero = 'Q' | 'D' | 'T'
export const TIPOS_NUMERO: readonly TipoNumero[] = ['Q', 'D', 'T']

/** Lo último dado de cada tipo (`numeros/<id>.json`). */
export type NumerosDados = Record<TipoNumero, number>

export const SIN_DADOS: NumerosDados = { Q: 0, D: 0, T: 0 }

/** Lo dado leído de su archivo; lo que no se entiende cuenta como 0 (lo escrito en el proyecto lo cubre igual). */
export function leerDados(texto: string | null): NumerosDados {
  if (!texto) return { ...SIN_DADOS }
  try {
    const j = JSON.parse(texto.replace(/^﻿/, '')) as Record<string, unknown>
    const de = (t: TipoNumero) => {
      const v = j?.[t]
      return typeof v === 'number' && Number.isInteger(v) && v > 0 ? v : 0
    }
    return { Q: de('Q'), D: de('D'), T: de('T') }
  } catch {
    return { ...SIN_DADOS }
  }
}

/** Como lo escribe el script: `{"Q":381,"D":254,"T":179}`. */
export function escribirDados(d: NumerosDados): string {
  return `{"Q":${d.Q},"D":${d.D},"T":${d.T}}`
}

/** El mayor número de ese tipo nombrado en unos textos (`D-12` en cualquier lugar; no `ID-4` ni `PA-I4`). */
export function mayorEscrito(textos: readonly string[], tipo: TipoNumero): number {
  const patron = new RegExp(`\\b${tipo}-0*(\\d{1,5})\\b`, 'g')
  let mayor = 0
  for (const t of textos) for (const m of t.matchAll(patron)) mayor = Math.max(mayor, Number(m[1]))
  return mayor
}

/** El número de una respuesta por el nombre de su archivo o carpeta (`Q-12.md`, `Q-12`); 0 si no es una. */
export function numeroDeRespuesta(nombre: string): number {
  const m = /^Q-0*(\d{1,5})(\.md)?$/i.exec(nombre)
  return m ? Number(m[1]) : 0
}

/** El siguiente: el mayor entre lo dado y lo escrito, más uno. */
export function siguienteNumero(dados: NumerosDados, escrito: number, tipo: TipoNumero): number {
  return Math.max(dados[tipo], escrito) + 1
}

// ── Las copias (PA-I5, D-254 › 1, 8 y 9) ──────────────────────────────────────────────────────────────────────────

/** Una copia abierta: un `git worktree` del proyecto para un frente, en los datos de Iridium. */
export interface Copia {
  /** La carpeta del proyecto. */
  proyecto: string
  /** La carpeta del frente (`docs/modulos/<frente>`). */
  frente: string
  /** La carpeta de la copia. */
  carpeta: string
  /** `paralelo/<frente>`. */
  rama: string
  /** La rama del proyecto de la que salió y adonde se junta. */
  base: string
  /** Cuándo se abrió (ms). */
  desde: number
  /** Lo último que se juntó con el proyecto. */
  juntado?: { cuando: number; commits: number }
  /** Lo que no se pudo juntar solo (las dos cambiaron lo mismo); se va al juntar bien. */
  choca?: { cuando: number; archivos: string[] }
}

/** Una copia terminada: su conversación queda en Anteriores del proyecto (PA-9). */
export interface CopiaTerminada {
  proyecto: string
  frente: string
  carpeta: string
  cuando: number
}

export interface DatosCopias {
  version: 1
  copias: Copia[]
  terminadas: CopiaTerminada[]
}

export const SIN_COPIAS: DatosCopias = { version: 1, copias: [], terminadas: [] }

const esTexto = (v: unknown): v is string => typeof v === 'string' && v !== ''
const esNumero = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)

/** `copias.json`; lo que no se entiende de una entrada la deja afuera. Un archivo que no es JSON tira (leerDatos lo aparta). */
export function leerCopias(texto: string): DatosCopias {
  const j = JSON.parse(texto.replace(/^\uFEFF/, '')) as Record<string, unknown>
  const lista = (v: unknown): Record<string, unknown>[] =>
    Array.isArray(v) ? v.filter((x): x is Record<string, unknown> => !!x && typeof x === 'object') : []
  const copias: Copia[] = []
  for (const c of lista(j?.copias)) {
    if (![c.proyecto, c.frente, c.carpeta, c.rama, c.base].every(esTexto) || !esNumero(c.desde)) continue
    const copia: Copia = {
      proyecto: c.proyecto as string,
      frente: c.frente as string,
      carpeta: c.carpeta as string,
      rama: c.rama as string,
      base: c.base as string,
      desde: c.desde as number,
    }
    const ju = c.juntado as Record<string, unknown> | undefined
    if (ju && esNumero(ju.cuando) && esNumero(ju.commits))
      copia.juntado = { cuando: ju.cuando, commits: ju.commits }
    const ch = c.choca as Record<string, unknown> | undefined
    if (ch && esNumero(ch.cuando) && Array.isArray(ch.archivos))
      copia.choca = { cuando: ch.cuando, archivos: ch.archivos.filter(esTexto) }
    copias.push(copia)
  }
  const terminadas: CopiaTerminada[] = []
  for (const t of lista(j?.terminadas))
    if ([t.proyecto, t.frente, t.carpeta].every(esTexto) && esNumero(t.cuando))
      terminadas.push({
        proyecto: t.proyecto as string,
        frente: t.frente as string,
        carpeta: t.carpeta as string,
        cuando: t.cuando as number,
      })
  return { version: 1, copias, terminadas }
}

export function escribirCopias(d: DatosCopias): string {
  return `${JSON.stringify(d, null, 2)}\n`
}

/** Un nombre que sirve de carpeta y de rama: minúsculas, letras, números y guiones (`Mi Frente` → `mi-frente`). */
export function nombreSeguro(nombre: string): string {
  const s = nombre
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return s || 'copia'
}

/** La rama de la copia de un frente. */
export function ramaDeCopia(frente: string): string {
  return `paralelo/${nombreSeguro(frente)}`
}

/** Si una ruta (relativa, con `/`) cae en algo de lo que toca el frente o en su carpeta. */
function tocaRuta(ruta: string, toca: readonly string[], frente: string): boolean {
  const r = ruta.replace(/\\/g, '/').replace(/^"|"$/g, '')
  const cubre = (a: string) => r === a || r.startsWith(`${a}/`)
  return cubre(`docs/modulos/${frente}`) || toca.some(cubre)
}

/** `ya`: ya trabaja en paralelo y el botón es Ver en paralelo. */
export type { PuedeParalelo }

/**
 * Si un frente puede empezar a trabajar en paralelo (PA-6, D-254 › 8), y si no, por qué, en las palabras de la UX.
 * @param frentes los del mapa del proyecto, con `toca` y `choques`.
 * @param enParalelo las claves de los frentes de este proyecto con copia abierta.
 * @param abiertasEnTotal las copias abiertas en todos los proyectos (cuentan contra «A la vez»).
 * @param sucios las rutas con cambios sin commit del proyecto (`git status`); null si no tiene git.
 */
export function puedeIrEnParalelo(
  clave: string,
  frentes: readonly {
    clave: string
    nombre: string
    toca: readonly string[] | null
    choques: readonly { clave: string }[]
  }[],
  enParalelo: readonly string[],
  abiertasEnTotal: number,
  aLaVez: number,
  sucios: readonly string[] | null,
): PuedeParalelo {
  if (enParalelo.includes(clave)) return { tipo: 'ya' }
  const f = frentes.find((x) => x.clave === clave)
  if (!f?.toca) return { tipo: 'no', motivo: 'Para ir en paralelo, primero tiene que decir qué toca' }
  const choca = f.choques.find((c) => enParalelo.includes(c.clave))
  if (choca) {
    const nombre = frentes.find((x) => x.clave === choca.clave)?.nombre ?? choca.clave
    return { tipo: 'no', motivo: `Choca con ${nombre}, que ya trabaja en paralelo` }
  }
  if (abiertasEnTotal >= aLaVez)
    return {
      tipo: 'no',
      motivo: `Ya ${abiertasEnTotal === 1 ? 'trabaja 1' : `trabajan ${abiertasEnTotal}`} en paralelo: es el máximo de Ajustes › Capacidades`,
    }
  if (sucios === null) return { tipo: 'no', motivo: 'Hace falta git: lo prepara Publicar en GitHub' }
  if (sucios.some((r) => tocaRuta(r, f.toca ?? [], clave)))
    return { tipo: 'no', motivo: 'Hay cambios sin guardar en lo que toca el frente: hacé Commit primero' }
  return { tipo: 'puede' }
}

/** Las rutas de `git status --porcelain` (la nueva en un renombre). */
export function rutasDeEstado(porcelana: string): string[] {
  return porcelana
    .split(/\r?\n/)
    .filter((l) => l.length > 3)
    .map((l) => {
      const resto = l.slice(3)
      const flecha = resto.indexOf(' -> ')
      return (flecha >= 0 ? resto.slice(flecha + 4) : resto).replace(/^"|"$/g, '')
    })
}

/**
 * El frente de lo que tocó una herramienta (T-181, R-147): la carpeta de `docs/modulos/<carpeta>/` que aparece en la
 * ruta de un archivo o en un comando, la última si hay varias; null si no toca un frente. Así Frentes sabe en qué
 * frente trabaja una IA aunque la haya empezado el usuario con Continuar.
 */
export function frenteDeObjeto(objeto: string | null): string | null {
  if (!objeto) return null
  const todas = [...objeto.matchAll(/docs[\\/]+modulos[\\/]+([^\\/\s"'`*?]+)[\\/]/gi)]
  return todas.at(-1)?.[1] ?? null
}
