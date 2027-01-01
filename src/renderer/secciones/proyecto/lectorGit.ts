// El lector de git de cada proyecto (T-419): uno solo para la barra, Archivos y la sección Git. Consulta mientras alguien
// lo mira, al ritmo del que más seguido lo pide, y nunca dos veces a la vez.
import type { GitProyecto } from '../../../compartido/puente'
import { mismaRuta } from './enlaces'

/** Lo ya leído de cada proyecto: se muestra en el acto y se relee al entrar. */
const leidos = new Map<string, GitProyecto>()

interface Lector {
  /** Los que lo miran ahora y cada cuánto lo quieren. */
  miran: Map<() => void, number>
  reloj: { cadaMs: number; id: number } | null
  soltarDocs: (() => void) | null
}
const lectores = new Map<string, Lector>()

/** Las lecturas pedidas de cada proyecto; `otra`: algo cambió con una en marcha, y al terminar va una más. */
const pedidas = new Map<string, { empezo: boolean; otra: boolean }>()

export const gitLeido = (ruta: string): GitProyecto | null => leidos.get(ruta) ?? null

/** Lo relee. Los que piden en el mismo momento comparten la lectura. */
export function leerGit(ruta: string): void {
  const en = pedidas.get(ruta)
  if (en) {
    // Una que ya empezó puede no traer lo que acaba de cambiar.
    if (en.empezo) en.otra = true
    return
  }
  const esta = { empezo: false, otra: false }
  pedidas.set(ruta, esta)
  queueMicrotask(() => {
    esta.empezo = true
    void window.iridium
      .git(ruta)
      .then((g) => {
        leidos.set(ruta, g)
        for (const avisar of lectores.get(ruta)?.miran.keys() ?? []) avisar()
      })
      .finally(() => {
        pedidas.delete(ruta)
        if (esta.otra) leerGit(ruta)
      })
  })
}

/** Pone el reloj al ritmo del que más seguido lo pide; sin nadie, lo para. */
function ajustar(ruta: string, l: Lector): void {
  const cadaMs = l.miran.size > 0 ? Math.min(...l.miran.values()) : null
  if (l.reloj?.cadaMs === cadaMs) return
  if (l.reloj) window.clearInterval(l.reloj.id)
  l.reloj =
    cadaMs === null
      ? null
      : {
          cadaMs,
          // La de cada tanto no se suma a una en marcha: git lento no las encola.
          id: window.setInterval(() => document.hasFocus() && !pedidas.has(ruta) && leerGit(ruta), cadaMs),
        }
}

/** Lo mira hasta que se suelta lo que devuelve: `avisar` cada vez que hay una lectura nueva. */
export function mirarGit(ruta: string, cadaMs: number, avisar: () => void): () => void {
  const l: Lector = lectores.get(ruta) ?? { miran: new Map(), reloj: null, soltarDocs: null }
  lectores.set(ruta, l)
  l.miran.set(avisar, cadaMs)
  l.soltarDocs ??= window.iridium.alCambiarDocs((r) => {
    if (mismaRuta(r, ruta)) leerGit(ruta)
  })
  ajustar(ruta, l)
  return () => {
    l.miran.delete(avisar)
    ajustar(ruta, l)
    if (l.miran.size > 0) return
    l.soltarDocs?.()
    lectores.delete(ruta)
  }
}
