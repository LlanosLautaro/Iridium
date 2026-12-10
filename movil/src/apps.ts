// Apps (frente Android, T-236; `diseno-tecnico.md` › Los APK de tus proyectos): qué botón lleva cada app de tus
// proyectos según lo que hay en el celular. Sin Capacitor: lo usan la pantalla y las pruebas.
import type { AppDeProyecto } from '../../src/compartido/celular'

export type Instalada = { codigo: number | null; version: string | null }

/** Lo que se puede hacer con una app: instalarla, ponerla al día con la de la PC o abrirla (ya al día). */
export type QueHacer = 'instalar' | 'actualizar' | 'abrir'

export function queHacer(app: AppDeProyecto, instalada: Instalada | undefined): QueHacer {
  if (!instalada || instalada.codigo === null) return 'instalar'
  return instalada.codigo < app.codigo ? 'actualizar' : 'abrir'
}

/** Con qué nombre se guarda en el celular el APK bajado de una app: uno por proyecto. */
export const archivoDeApp = (app: AppDeProyecto) => `app-${app.id}.apk`

/** El camino de la PC que da el APK de una app. */
export const caminoDeApp = (app: AppDeProyecto) => `/api/apps/${encodeURIComponent(app.id)}/apk`

/** El tamaño a la vista: «12 MB», «850 KB». */
export function tamanoALaVista(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${Math.max(1, Math.round(bytes / (1024 * 1024)))} MB`
  return `${Math.max(1, Math.round(bytes / 1024))} KB`
}
