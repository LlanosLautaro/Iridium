import type { ApiIridium } from '../compartido/puente'

declare global {
  /** Con qué se armó esta versión (CO-I5, `electron.vite.config.ts`): cuándo (ms), el commit y si había cambios sin commitear. */
  const __ARMADO__: {
    fecha: number
    commit: string
    mensaje: string
    sinGuardar: boolean
    /** Los últimos commits, del más nuevo al más viejo (Q-290). */
    cambios: { commit: string; fecha: number; mensaje: string; version: string }[]
  }
  interface Window {
    iridium: ApiIridium
  }
}

// El `<webview>` de Electron (la maqueta grande de Diseño, S-4, y la vista propia de un plugin, D-268): la ventana tiene
// `webviewTag` y el proceso principal rehace sus opciones al adjuntarlo. Acá solo lo que usan las secciones.
declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      webview: React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        src?: string
        partition?: string
      }
    }
  }
}
