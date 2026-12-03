// En paralelo, parte 3 (T-157, D-254): lo que se calcula sin tocar el disco. Por ahora, los números: el siguiente
// `Q-n`, `D-n` o `T-n` de un proyecto es el mayor entre lo ya dado y lo escrito en el proyecto y sus copias, más uno
// (`modulos/paralelo/diseno-tecnico.md` › Parte 3, punto 4). El script `iridium-numero` hace la misma cuenta.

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
