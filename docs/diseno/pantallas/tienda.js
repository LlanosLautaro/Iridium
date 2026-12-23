// Lo que se mueve en las maquetas de la Tienda (T-182): la tira de capturas (PZ-19) abre la ampliada con ← y → y se
// cierra con Esc o con un clic afuera; Instalar recorre en qué va (Bajando, Comprobando, Instalando, Instalada) y la
// tira chica se ordena arrastrando. No guarda nada.

// La ampliada: un velo con la captura grande, la cuenta y ← →.
function abrirAmpliada(tira, i) {
  const capturas = [...tira.querySelectorAll('.captura:not(.cargando)')]
  if (!capturas.length) return
  const nombre = tira.dataset.app ?? 'la app'
  const velo = document.createElement('div')
  velo.className = 'velo'
  velo.innerHTML = `
    <figure class="captura-grande" role="dialog" aria-label="Capturas de ${nombre}">
      <button class="boton solo-icono cerrar-captura" aria-label="Cerrar">${icono('cerrar')}</button>
      <div class="marco-captura">
        <div class="imagen"></div>
        <button class="pasar-captura anterior" aria-label="Anterior">${icono('izquierda')}</button>
        <button class="pasar-captura siguiente" aria-label="Siguiente">${icono('derecha')}</button>
      </div>
      <figcaption class="pie-captura">
        <span class="cuenta-captura"></span>
      </figcaption>
    </figure>`
  const mostrar = () => {
    velo.querySelector('.imagen').innerHTML = capturas[i].innerHTML
    velo.querySelector('.cuenta-captura').textContent = `Captura ${i + 1} de ${capturas.length} · ${nombre}`
  }
  const pasar = (d) => { i = (i + d + capturas.length) % capturas.length; mostrar() }
  const cerrar = () => { velo.remove(); document.removeEventListener('keydown', teclas); capturas[i].focus() }
  const teclas = (e) => {
    if (e.key === 'ArrowLeft') pasar(-1)
    else if (e.key === 'ArrowRight') pasar(1)
    else if (e.key === 'Escape') cerrar()
  }
  velo.addEventListener('click', (e) => {
    if (e.target.closest('.anterior')) pasar(-1)
    else if (e.target.closest('.siguiente')) pasar(1)
    else if (e.target.closest('.cerrar-captura') || !e.target.closest('.captura-grande')) cerrar()
  })
  document.addEventListener('keydown', teclas)
  document.body.append(velo)
  mostrar()
  velo.querySelector('.siguiente').focus()
}

for (const tira of document.querySelectorAll('.tira-capturas:not(.chica)')) {
  tira.addEventListener('click', (e) => {
    const c = e.target.closest('.captura:not(.cargando)')
    if (c) abrirAmpliada(tira, [...tira.querySelectorAll('.captura:not(.cargando)')].indexOf(c))
  })
}

// La tira chica: se ordena arrastrando y la ✕ saca una.
for (const tira of document.querySelectorAll('.tira-capturas.chica')) {
  let arrastrada = null
  tira.addEventListener('dragstart', (e) => { arrastrada = e.target.closest('.captura'); arrastrada?.classList.add('arrastrando') })
  tira.addEventListener('dragend', () => { arrastrada?.classList.remove('arrastrando'); arrastrada = null })
  tira.addEventListener('dragover', (e) => {
    e.preventDefault()
    const sobre = e.target.closest('.captura')
    if (!arrastrada || !sobre || sobre === arrastrada) return
    const r = sobre.getBoundingClientRect()
    sobre.parentElement.insertBefore(arrastrada, e.clientX < r.left + r.width / 2 ? sobre : sobre.nextSibling)
  })
  tira.addEventListener('click', (e) => { if (e.target.closest('.quitar')) e.target.closest('.captura').remove() })
}

// Instalar: el botón se vuelve la señal de en qué va; Cancelar, solo mientras baja.
const instalar = document.getElementById('instalar')
if (instalar) {
  const lugar = instalar.parentElement
  const original = lugar.innerHTML
  let reloj = null
  const poner = (html) => { lugar.innerHTML = html; ponerIconos(lugar) }
  const empezar = () => {
    let p = 0
    reloj = setInterval(() => {
      p += 7
      if (p < 100) poner(`<span class="progreso" role="status">Bajando ${p} %</span><button class="boton sin-fondo chico" id="cancelar">Cancelar</button>`)
      else {
        clearInterval(reloj)
        poner('<span class="progreso" role="status">Comprobando…</span>')
        reloj = setTimeout(() => {
          poner('<span class="progreso" role="status">Instalando…</span>')
          reloj = setTimeout(() => poner('<span class="senal">Instalada</span><button class="boton secundario">Abrir</button>'), 1400)
        }, 900)
      }
    }, 220)
  }
  lugar.addEventListener('click', (e) => {
    if (e.target.closest('#instalar')) empezar()
    if (e.target.closest('#cancelar')) { clearInterval(reloj); poner(original) }
  })
}
