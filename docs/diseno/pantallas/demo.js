// El resalte de la demo (T-191, Q-394): una bolita en el acento recorre el borde de lo que hay que tocar (.senalado) y deja
// una estela corta de bolitas que se apagan. Va encima de la pantalla, no dentro del elemento: así sirve también para un
// campo de texto, que no puede llevar nada adentro. Con «reducir movimiento» queda quieto: el borde fino, sin bolitas.
// En la app lo dibuja GuiaDemo con la misma forma (modulos/demo/diseno-tecnico.md › El globo y sus marcas).
{
  const SEP = 7 // separación entre las bolitas de la estela, en píxeles
  const ESTELA = [3.2, 2.6, 2.1, 1.6, 1.2] // el radio de la cabeza y de cada bolita que la sigue
  const MARGEN = 5 // cuánto se separa el recorrido del borde de lo señalado

  const armar = (el) => {
    const capa = document.createElement('div')
    capa.className = 'resalte-demo'
    capa.setAttribute('aria-hidden', 'true')
    // El SVG se arma con el lector de HTML, que le pone solo su espacio de nombres.
    capa.innerHTML = `<svg><rect class="pista"></rect>${ESTELA.map(() => '<rect class="bolita"></rect>').join('')}</svg>`
    const [pista, ...bolitas] = capa.querySelectorAll('rect')
    bolitas.forEach((b, i) => {
      b.style.strokeWidth = String(ESTELA[i] * 2)
      b.style.setProperty('--atras', String(i * SEP))
      b.style.opacity = String(1 - i * 0.18)
    })
    document.body.appendChild(capa)

    let antes = ''
    const ubicar = () => {
      const c = el.getBoundingClientRect()
      const radio = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0
      const w = c.width + MARGEN * 2
      const h = c.height + MARGEN * 2
      const ahora = [c.left, c.top, w, h, radio].join()
      if (ahora !== antes) {
        antes = ahora
        Object.assign(capa.style, { left: `${c.left - MARGEN}px`, top: `${c.top - MARGEN}px`, width: `${w}px`, height: `${h}px` })
        for (const x of [pista, ...bolitas]) {
          x.setAttribute('width', String(w))
          x.setAttribute('height', String(h))
          x.setAttribute('rx', String(Math.min(radio + MARGEN, h / 2)))
        }
        const largo = pista.getTotalLength()
        // La bolita va a velocidad pareja: un botón chico da la vuelta en ~1,6 s; el compositor, en ~4 s.
        capa.style.setProperty('--largo', String(largo))
        capa.style.setProperty('--vuelta', `${Math.min(4, Math.max(1.6, largo / 260)).toFixed(2)}s`)
      }
      capa.hidden = !el.isConnected || c.width === 0
      requestAnimationFrame(ubicar)
    }
    ubicar()
  }

  // Las maquetas marcan lo señalado al cargar (algunas con su propio script, después de piezas.js): se espera a que esté.
  addEventListener('load', () => document.querySelectorAll('.senalado').forEach(armar))
}
