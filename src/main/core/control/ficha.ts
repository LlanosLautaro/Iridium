// `.proyecto.json` (frente Tipos de proyecto, D-221): el `tipo`, si está, es uno que existe. Lo demás de la ficha lo
// muestra la tarjeta («sin clasificar», el motivo de una dañada), así que acá no se repite.
import { tipoDesconocido } from '../../../compartido/tipos-proyecto'
import type { Regla } from './tipos'

export const RUTA_FICHA = '.proyecto.json'

export const reglaFicha: Regla = (a) => {
  if (!a.ficha) return []
  let json: unknown
  try {
    json = JSON.parse(a.ficha.replace(/^﻿/, ''))
  } catch {
    return []
  }
  if (typeof json !== 'object' || json === null || Array.isArray(json)) return []
  const malo = tipoDesconocido((json as Record<string, unknown>).tipo)
  if (malo === null) return []
  const linea = a.ficha.split('\n').findIndex((l) => /"tipo"\s*:/.test(l))
  return [
    {
      regla: 'ficha',
      archivo: RUTA_FICHA,
      linea: linea >= 0 ? linea + 1 : null,
      texto: `el tipo «${malo}» no existe: es \`herramienta\` o \`juego\`; una app no lleva el campo`,
    },
  ]
}
