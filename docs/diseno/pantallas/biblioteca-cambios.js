// Lo que comparten las maquetas de Cambios, versiones, versión nueva y Publicar de la Biblioteca (T-372, E-82): cómo se
// dibuja un cambio y la tira de estados. Va después de piezas.js. Muestra solo lo que guarda `.iridium/`.

/** Un botón con ícono opcional. */
const boton = (texto, atributos = '', clase = 'sin-fondo chico', ic = '') =>
  `<button class="boton ${clase}" ${atributos}>${ic ? icono(ic) : ''}${texto}</button>`

/** Lo que salió y lo que entró: [antes, ahora], con null si no había. */
const queCambio = (trozos) =>
  trozos
    .map(([antes, ahora]) => `<div class="trozo">${antes ? `<p class="antes"><b>− Antes</b><span>${antes}</span></p>` : ''}${ahora ? `<p class="ahora"><b>+ Ahora</b><span>${ahora}</span></p>` : ''}</div>`)
    .join('')

let cuenta = 0
/**
 * Un renglón: `t` el título, `d` qué se hizo, quién y cuándo, `p` el porqué, `c` lo que cambió, `botones` los demás.
 * «Ver qué cambió» lo abre en su lugar.
 */
function renglon({ t, d, p, c, botones = '', enlace = 'biblioteca-versiones.html', senal = '' }) {
  const id = `cambio-${++cuenta}`
  const titulo = enlace ? `<a href="${enlace}">${t}</a>` : t
  return `<div class="fila cambio"><span class="principal-fila"><span class="titulo-fila">${titulo}</span><span class="detalle">${d}</span>${p ? `<span class="porque">${p}</span>` : ''}</span>${senal}
    <span class="acciones siempre">${c ? `<button class="boton sin-fondo chico" data-ver="${id}" aria-expanded="false" aria-controls="${id}">Ver qué cambió</button>` : ''}${botones}</span></div>
    ${c ? `<div class="que-cambio" id="${id}" hidden>${queCambio(c)}</div>` : ''}`
}
const lista = (renglones) => `<div class="filas con-lineas">${renglones.map((r) => (typeof r === 'string' ? r : renglon(r))).join('')}</div>`
const bloque = (titulo, cuerpo, derecha = '') =>
  `<section class="bloque"><h2 class="bloque-titulo">${titulo}${derecha ? `<span class="derecha">${derecha}</span>` : ''}</h2>${cuerpo}</section>`
const recuadro = (clase, ic, titulo, texto, acciones = '') =>
  `<div class="recuadro ${clase}" role="${clase === 'error' ? 'alert' : 'status'}">${ic ? icono(ic) : ''}<div class="cuerpo-recuadro"><strong>${titulo}</strong>${texto ? `<span>${texto}</span>` : ''}${acciones ? `<div class="acciones-recuadro">${acciones}</div>` : ''}</div></div>`

/** Los filtros que no entran se corren de costado y el lado con más se desvanece (PZ-6, T-266). */
function desvanecer(f) {
  const ver = () => {
    f.classList.toggle('mas-izq', f.scrollLeft > 1)
    f.classList.toggle('mas-der', f.scrollLeft + f.clientWidth < f.scrollWidth - 1)
  }
  f.addEventListener('scroll', ver)
  f.addEventListener('wheel', (e) => { f.scrollLeft += e.deltaY })
  new ResizeObserver(ver).observe(f)
}

/**
 * Los estados de una maqueta: { clave: [nombre, () => html] }. El primero es el de entrada; los demás, con #clave o con
 * la tira de abajo. `alEntrar` corre después de dibujar.
 */
function estados(todos, alEntrar) {
  const zona = document.querySelector('.bc')
  const tira = document.createElement('div')
  tira.className = 'estados-maqueta'
  tira.innerHTML = `<span>Solo en la maqueta, ver:</span>${Object.entries(todos).map(([k, [n]]) => `<a class="boton sin-fondo chico" href="#${k}">${n}</a>`).join('')}`
  zona.after(tira)
  const dibujar = () => {
    const k = location.hash.slice(1) in todos ? location.hash.slice(1) : Object.keys(todos)[0]
    zona.innerHTML = todos[k][1]()
    for (const a of tira.querySelectorAll('a')) a.classList.toggle('secundario', a.hash === `#${k}`)
    ponerIconos(zona)
    for (const f of zona.querySelectorAll('.en-linea')) desvanecer(f)
    alEntrar?.(k, zona)
  }
  addEventListener('hashchange', dibujar)
  dibujar()
}

document.addEventListener('click', (e) => {
  const ver = e.target.closest('[data-ver]')
  if (ver) {
    const d = document.getElementById(ver.dataset.ver)
    d.hidden = !d.hidden
    ver.setAttribute('aria-expanded', String(!d.hidden))
    ver.textContent = d.hidden ? 'Ver qué cambió' : 'Ocultar'
  }
  const va = e.target.closest('[data-va]')
  if (va) location.hash = va.dataset.va
})
