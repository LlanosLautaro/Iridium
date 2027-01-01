// `.proyecto.json` (frente Tipos de proyecto, D-221): el `tipo`, si está, es uno que existe; `demo` (frente Demo, D-264),
// si está, es `true`; `pruebas` (E-195), si está, dice qué correr y cada cuántos encargos. Lo demás de la ficha lo muestra la tarjeta («sin clasificar», el motivo de una dañada), así que
// acá no se repite.

import { leerTipo, tipoDesconocido } from '../../../compartido/tipos-proyecto'
import { leerRegla } from '../completa'
import type { Aviso, Regla } from './tipos'

export const RUTA_FICHA = '.proyecto.json'

/** La línea (desde 1) donde está el campo; null si no se encuentra. */
function lineaDe(ficha: string, campo: string): number | null {
  const i = ficha.split('\n').findIndex((l) => l.includes(`"${campo}"`) && /"\s*:/.test(l))
  return i >= 0 ? i + 1 : null
}

export const reglaFicha: Regla = (a) => {
  if (!a.ficha) return []
  let json: unknown
  try {
    json = JSON.parse(a.ficha.replace(/^﻿/, ''))
  } catch {
    return []
  }
  if (typeof json !== 'object' || json === null || Array.isArray(json)) return []
  const o = json as Record<string, unknown>
  const avisos: Aviso[] = []
  // `demo` lo escribe Iridium al adoptar el proyecto de la demo: `true`, o sin el campo.
  if ('demo' in o && o.demo !== true)
    avisos.push({
      regla: 'ficha',
      archivo: RUTA_FICHA,
      linea: lineaDe(a.ficha, 'demo'),
      texto: 'el campo `demo` lo escribe Iridium: va `true` en el proyecto de la demo, o no va',
    })
  // Mal escrito, Iridium no corre nada y nadie se entera.
  const { mal } = leerRegla(o.pruebas)
  if (mal)
    avisos.push({ regla: 'ficha', archivo: RUTA_FICHA, linea: lineaDe(a.ficha, 'pruebas'), texto: mal })
  const malo = tipoDesconocido(o.tipo)
  if (malo === null) return avisos
  // «Herramienta» o « juego»: la tarjeta ya lo lee bien (`leerTipo`), pero va escrito como lo espera el framework.
  const casi = leerTipo(malo) !== 'app' ? leerTipo(malo) : null
  avisos.push({
    regla: 'ficha',
    archivo: RUTA_FICHA,
    linea: lineaDe(a.ficha, 'tipo'),
    texto: casi
      ? `el tipo se escribe \`${casi}\`, en minúscula y sin espacios (dice «${malo}»)`
      : `el tipo «${malo}» no existe: es \`herramienta\`, \`juego\` o \`espacio\`; una app no lleva el campo`,
  })
  return avisos
}
