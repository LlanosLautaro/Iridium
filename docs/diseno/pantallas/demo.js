// El resalte de la demo (T-191, Q-394; en el propio borde, T-201, Q-406): una bolita en el acento recorre el borde que lo
// que hay que tocar (.senalado) ya tiene, justo sobre su línea, y deja una estela corta de bolitas que se apagan; ese
// borde se enciende un poco (demo.css › La marca), como si estuviera activo. No se dibuja un borde nuevo alrededor.
// Va en una capa encima de la pantalla, no dentro del elemento: así sirve también para un campo de texto, que no puede
// llevar nada adentro. Si lo señalado no tiene borde a la vista (una línea de texto), la bolita va por el contorno de su
// caja sobre una pista tenue. Con «reducir movimiento» queda quieto: el borde entero en el acento, sin bolitas.
// En la app lo dibuja GuiaDemo con la misma forma (modulos/demo/diseno-tecnico.md › El globo y sus marcas).
{
  const SEP = 6 // separación entre las bolitas de la estela, en píxeles
  const ESTELA = [2.4, 2, 1.6, 1.25, 0.9] // el radio de la cabeza y de cada bolita que la sigue: del ancho de un borde

  // ¿Lo señalado tiene un borde que se ve? Con ancho y con un color que no sea transparente.
  const anchoBorde = (estilo) => {
    const ancho = parseFloat(estilo.borderTopWidth) || 0
    const color = estilo.borderTopColor
    const invisible = estilo.borderTopStyle === 'none' || color === 'transparent' || /rgba\([^)]*,\s*0\)$/.test(color)
    return invisible ? 0 : ancho
  }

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
      const estilo = getComputedStyle(el)
      const radio = parseFloat(estilo.borderTopLeftRadius) || 0
      const borde = anchoBorde(estilo)
      const ahora = [c.left, c.top, c.width, c.height, radio, borde].join()
      if (ahora !== antes) {
        antes = ahora
        // La capa ocupa la caja del elemento; el recorrido va por el medio de su borde (sin borde, por el contorno).
        Object.assign(capa.style, { left: `${c.left}px`, top: `${c.top}px`, width: `${c.width}px`, height: `${c.height}px` })
        const m = borde / 2
        const w = Math.max(0, c.width - borde)
        const h = Math.max(0, c.height - borde)
        for (const x of [pista, ...bolitas]) {
          x.setAttribute('x', String(m))
          x.setAttribute('y', String(m))
          x.setAttribute('width', String(w))
          x.setAttribute('height', String(h))
          x.setAttribute('rx', String(Math.min(Math.max(radio - m, 0), h / 2)))
        }
        // Con borde propio, la pista es ese borde: la del SVG solo va cuando no hay uno a la vista.
        capa.classList.toggle('con-borde', borde > 0)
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
