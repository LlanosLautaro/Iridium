// Lo que miran las pruebas de calidad de una sección con la app abierta: el contraste y lo que se sale de su ancho.
import type { Locator } from '@playwright/test'

/** Los textos de `vista` con menos contraste que WCAG AA (4,5:1) contra su fondo real; lo apagado no cuenta. */
export const textosBajos = (vista: Locator) =>
  vista.evaluate((el) => {
    const lienzo = document.createElement('canvas')
    lienzo.width = lienzo.height = 1
    const ctx = lienzo.getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D
    const rgba = (c: string): number[] => {
      ctx.clearRect(0, 0, 1, 1)
      ctx.fillStyle = '#000'
      ctx.fillStyle = c
      ctx.fillRect(0, 0, 1, 1)
      const d = ctx.getImageData(0, 0, 1, 1).data
      return [d[0] ?? 0, d[1] ?? 0, d[2] ?? 0, (d[3] ?? 0) / 255]
    }
    const sobre = (a: number[], b: number[]) =>
      [0, 1, 2].map((i) => (a[i] ?? 0) * (a[3] ?? 1) + (b[i] ?? 0) * (1 - (a[3] ?? 1)))
    const lum = (c: number[]) => {
      const f = (v = 0) => {
        const s = v / 255
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
      }
      return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2])
    }
    const fondo = (desde: Element) => {
      const capas: number[][] = []
      for (let e: Element | null = desde; e; e = e.parentElement) {
        const c = rgba(getComputedStyle(e).backgroundColor)
        if ((c[3] ?? 0) > 0) capas.push(c)
        if ((c[3] ?? 0) >= 1) break
      }
      let b = [0, 0, 0]
      for (const c of capas.reverse()) b = sobre(c, b)
      return b
    }
    const bajos: string[] = []
    let medidos = 0
    const caminante = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
    for (let n = caminante.nextNode(); n; n = caminante.nextNode()) {
      const t = n.textContent?.trim()
      const padre = n.parentElement
      if (!t || !padre || padre.closest('svg, .solo-lector, :disabled')) continue
      const b = fondo(padre)
      const [x, y] = [lum(sobre(rgba(getComputedStyle(padre).color), b)), lum(b)]
      const r = (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
      medidos++
      if (r < 4.5) bajos.push(`${t.slice(0, 40)}: ${r.toFixed(2)}`)
    }
    return { medidos, bajos: [...new Set(bajos)] }
  })

/** Lo que se sale del ancho de `vista` (sin contar lo que se desplaza a propósito, la tira de capturas). */
export const seSalen = (vista: Locator) =>
  vista.evaluate((v) => {
    const borde = v.getBoundingClientRect().right + 1
    return [...v.querySelectorAll<HTMLElement>('*')]
      .filter((e) => !e.closest('.tira-capturas') && e.getBoundingClientRect().right > borde)
      .map((e) => `${e.tagName}.${e.className}`)
      .slice(0, 5)
  })
