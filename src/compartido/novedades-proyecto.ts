// Las novedades de un proyecto (frente Novedades, T-214, Q-428): lo mismo que el cartel «Mientras no estabas», pero de
// ese proyecto y sin irse al tocar Listo. Lo que la IA avanzó sola o abrió el arranque (con lo que dejó: preguntas,
// terminó, falló) y las veces que la app se armó sola, de los últimos 7 días (lo que guarda `arranques.json`). Sin ver
// queda lo que el cartel todavía muestra y no se miró en la sección: si tocaste Listo en el cartel, ya lo viste.
import type { ArmadoSinUsarVista, EstadoArranque, RenglonArranqueVista } from './puente'

/** La clave de un proyecto: su ruta en minúsculas y con `\` (Windows las escribe de varias formas). */
export function claveDeRuta(ruta: string): string {
  return ruta
    .replace(/[\\/]+/g, '\\')
    .replace(/\\$/, '')
    .toLowerCase()
}

/** Un renglón de Novedades: un momento del avance solo o del arranque, o una vez que la app se armó sola. */
export type NovedadProyecto =
  | { tipo: 'avance'; cuando: number; clave: string; r: RenglonArranqueVista; sinVer: boolean }
  | { tipo: 'armado'; cuando: number; clave: string; a: ArmadoSinUsarVista; sinVer: boolean }

export interface NovedadesDeProyecto {
  /** Del más nuevo al más viejo. */
  renglones: NovedadProyecto[]
  sinVer: number
}

const claveAvance = (r: RenglonArranqueVista) => `r${r.cuando}`
const claveArmado = (a: ArmadoSinUsarVista) => `a${a.cuando}`

/**
 * Las novedades de `ruta`: los momentos que abrieron una conversación en el proyecto y sus armados. `visto`: hasta
 * cuándo se miró la sección (null, nunca); sin ver queda lo del cartel (`aviso` y `armados`) más nuevo que eso.
 */
export function novedadesDeProyecto(
  ruta: string,
  arranque: Pick<EstadoArranque, 'semana' | 'aviso' | 'armados' | 'armadosSemana'> | null,
  visto: number | null,
): NovedadesDeProyecto {
  if (!arranque) return { renglones: [], sinVer: 0 }
  const clave = claveDeRuta(ruta)
  const delProyecto = (otra: string) => claveDeRuta(otra) === clave
  const despues = (cuando: number) => cuando > (visto ?? Number.NEGATIVE_INFINITY)
  const enElCartel = new Set([
    ...arranque.aviso.filter((r) => r.proyecto && delProyecto(r.proyecto.ruta)).map(claveAvance),
    ...arranque.armados.filter((a) => delProyecto(a.ruta)).map(claveArmado),
  ])
  const renglones: NovedadProyecto[] = [
    ...arranque.semana
      .filter((r) => r.resultado === 'arranco' && r.proyecto && delProyecto(r.proyecto.ruta))
      .map((r): NovedadProyecto => {
        const k = claveAvance(r)
        return {
          tipo: 'avance',
          cuando: r.cuando,
          clave: k,
          r,
          sinVer: enElCartel.has(k) && despues(r.cuando),
        }
      }),
    ...(arranque.armadosSemana ?? arranque.armados)
      .filter((a) => delProyecto(a.ruta))
      .map((a): NovedadProyecto => {
        const k = claveArmado(a)
        return {
          tipo: 'armado',
          cuando: a.cuando,
          clave: k,
          a,
          sinVer: enElCartel.has(k) && despues(a.cuando),
        }
      }),
  ].sort((x, y) => y.cuando - x.cuando)
  return { renglones, sinVer: renglones.filter((n) => n.sinVer).length }
}

/** Un día por bloque, del más nuevo al más viejo (`AAAA-MM-DD` del día local). */
export function porDia<T extends { cuando: number }>(
  renglones: readonly T[],
): { dia: string; renglones: T[] }[] {
  const dias: { dia: string; renglones: T[] }[] = []
  for (const n of renglones) {
    const f = new Date(n.cuando)
    const dia = `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`
    const ultimo = dias.at(-1)
    if (ultimo?.dia === dia) ultimo.renglones.push(n)
    else dias.push({ dia, renglones: [n] })
  }
  return dias
}
