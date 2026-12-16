// Las guías de cada sección (frente Demo, T-216): el mismo globo de la demo (PZ-18), sobre la sección de verdad.
// Cada maqueta trae su guion en <script type="application/json" id="guia">: el nombre y los pasos. Cada paso dice a qué
// apunta (un selector), de qué lado queda la punta y qué dice (la primera línea, la acción o qué es; las siguientes, en
// gris). «marca»: "suave" pone el borde punteado (se nombra, no se toca). «ir»: Continuar lleva a otra maqueta (la
// sección que sigue), con ?paso=n. El paso que se ve sale de ?paso=n (sin él, el primero).
// La guía no escribe ni manda nada: se mira y se sigue con Continuar; el último cambia Continuar por Terminar.
{
  const guion = JSON.parse(document.getElementById('guia').textContent)
  const total = guion.pasos.length
  const ahora = Math.min(total, Math.max(1, Number(new URLSearchParams(location.search).get('paso')) || guion.primero || 1))
  const paso = guion.pasos[ahora - 1]
  const negrita = (t) => t.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')

  const destino = document.querySelector(paso.apunta)
  if (destino && paso.marca === 'suave') destino.classList.add('senalado-suave')
  // Lo que aparece al pasar el mouse (las acciones de una fila) queda a la vista mientras el globo lo señala.
  destino?.closest('.acciones')?.classList.add('siempre')

  const globo = document.createElement('div')
  globo.className = 'globo-demo'
  globo.dataset.punta = paso.punta ?? 'izquierda'
  // Dentro de una ventana (Ajustes), el globo va encima de su velo.
  if (destino?.closest('.velo')) globo.classList.add('sobre-velo')
  globo.setAttribute('role', 'region')
  globo.setAttribute('aria-label', `Guía de ${guion.nombre}, paso ${ahora} de ${total}`)
  const puntos = guion.pasos.map((_, i) => `<i class="${i + 1 < ahora ? 'hecho' : i + 1 === ahora ? 'ahora' : ''}"></i>`).join('')
  const ultimo = ahora === total
  const siguiente = paso.ir ?? `${location.pathname.split('/').pop()}?paso=${ahora + 1}`
  const fin = guion.fin ?? 'guia-ajustes.html'
  globo.innerHTML = `
    <div class="cab-globo"><b>Guía · ${guion.nombre}</b> · ${ahora} de ${total}<span class="puntos-pasos">${puntos}</span></div>
    ${paso.texto.map((t) => `<p>${negrita(t)}</p>`).join('')}
    <div class="pie-globo"><a class="boton sin-fondo chico" href="${fin}">Salir de la guía</a><span class="derecha">${
      ultimo
        ? `<a class="boton principal chico senalado" data-demo="terminar-guia" href="${fin}">Terminar</a>`
        : `<a class="boton principal chico senalado" data-demo="continuar-guia" href="${siguiente}">Continuar</a>`
    }</span></div>`
  document.body.appendChild(globo)

  // El globo queda al lado de lo que señala, con la punta hacia él, sin salirse de la ventana.
  const ubicar = () => {
    if (!destino) return
    const r = destino.getBoundingClientRect()
    const g = globo.getBoundingClientRect()
    const lado = globo.dataset.punta
    let x, y
    if (lado === 'izquierda') { x = r.right + 14; y = r.top + r.height / 2 - 27 }
    else if (lado === 'derecha') { x = r.left - g.width - 14; y = r.top + r.height / 2 - 27 }
    else if (lado === 'arriba') { x = r.left + Math.min(r.width / 2, 60) - 33; y = r.bottom + 14 }
    else if (lado === 'abajo') { x = r.left + r.width / 2 - g.width + 33; y = r.top - g.height - 14 }
    else if (lado === 'izquierda-abajo') { x = r.right + 14; y = r.top + r.height / 2 - g.height + 27 }
    x = Math.min(Math.max(8, x), innerWidth - g.width - 8)
    y = Math.min(Math.max(8, y), innerHeight - g.height - 8)
    Object.assign(globo.style, { position: 'fixed', left: `${x}px`, top: `${y}px` })
  }
  ubicar()
  addEventListener('resize', ubicar)
  addEventListener('load', ubicar)
}
