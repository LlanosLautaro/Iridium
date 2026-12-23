/**
 * El mundo aislado de la vista propia de un plugin donde corre el selector de la Revisión (D-387): lo usan su preload y
 * `main/plugins/comentar.ts`. Aparte y sin dependencias: el preload de un plugin tiene que ser chico.
 */
export const MUNDO_COMENTAR = 1047

/**
 * Corre en ese mundo antes que el código del plugin: escucha primero en la ventana, así en modo comentar un clic no le
 * llega al plugin aunque él también escuche ahí. El selector, que entra después, suma sus oyentes a estas listas
 * (`extension/src/puente-electron.ts`). Solo pasan los gestos de verdad: una tecla o un clic inventados no cuentan.
 */
export const OIR_PRIMERO = `(() => {
  const listas = (globalThis.iridiumPrimero = {})
  for (const tipo of ['keydown', 'pointermove', 'pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click', 'dblclick', 'auxclick', 'contextmenu']) {
    const lista = (listas[tipo] = [])
    window.addEventListener(tipo, (e) => {
      if (!e.isTrusted) return
      for (const f of lista) { f(e); if (e.cancelBubble) return }
    }, { capture: true, passive: tipo === 'pointermove' })
  }
})()`
