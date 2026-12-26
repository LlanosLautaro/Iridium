// Las pestañas del chat (T-354, R-229), sobre la sección Frentes de hilos.js: reemplazan al selector «con quién hablas».
// <body data-chat="Historia"> abre con ese frente; data-mas="abierto", con la lista de las que no entran. No guarda nada.
// De la que empezó o terminó hace menos a la que hace más; el Director no se mueve.
let pestanas = [
  { n: 'Sonido', e: 'trabaja' }, { n: 'Historia', e: '', sinLeer: true }, { n: 'Clima', e: 'trabaja' },
  { n: 'Armas', e: 'espera' }, { n: 'Mapa', e: '' }, { n: 'Objetos', e: '', sinLeer: true },
]
const TITULOS = {
  Director: ['La escopeta y la lluvia', 'Hoy, 18:38'],
  Sonido: ['La lluvia oída desde adentro', 'Trabaja desde las 18:32'],
  Historia: ['Las seis cartas del sótano', 'Terminó a las 18:36'],
  Clima: ['La tormenta: relámpagos y truenos', 'Trabaja desde las 18:25'],
  Armas: ['La escopeta', 'Espera el motor, que lo usa Sonido'],
  Mapa: ['La casa, con sus dos pisos', 'Terminó a las 17:10'],
  Objetos: ['La mochila', 'Terminó a las 16:52'],
}
Object.assign(CHATS, {
  Sonido: ia('<p>Las seis muestras ya están mezcladas. Ahora las meto en el juego y pruebo entrar y salir de la casa.</p>', 'Sonido'),
  Historia: ia('<p>Escribí las seis cartas. Falta que digas quién las firma: te lo dejé en Q-19.</p>', 'Historia'),
  Clima: ia('<p>Los relámpagos ya iluminan el patio. Sigo con los truenos, que llegan después de la luz.</p>', 'Clima'),
  Mapa: ia('<p>La casa se recorre entera, sin huecos. Quedó en el juego.</p>', 'Mapa'),
  Objetos: ia('<p>Agarrar y soltar ya anda. La mochila es lo que sigue.</p>', 'Objetos'),
})
const DICE = { trabaja: 'trabajando', espera: 'espera algo que dejó en marcha', leer: 'sin leer', '': 'leída' }
const como = (p) => (p.e === 'trabaja' && !frenado ? 'trabaja' : p.sinLeer ? 'leer' : p.e === 'espera' ? 'espera' : '')
const lugar = (c) => (c ? `<span class="pch-lugar" title="${DICE[c][0].toUpperCase() + DICE[c].slice(1)}">${c === 'trabaja' ? icono('sync', 'ic ruedita') : c === 'espera' ? icono('reloj') : '<span class="punto acento"></span>'}</span>` : '')

function pestana(p) {
  const c = p.fija ? '' : como(p)
  const cerrable = !p.fija && !c
  const si = p.n === chat
  return `<div role="presentation" class="pch${si ? ' elegida' : ''}${c === 'leer' ? ' sin-leer' : ''}${cerrable ? ' con-cerrar' : ''}">` +
    `<button role="tab" aria-selected="${si}" tabindex="${si ? 0 : -1}" data-chat="${p.n}"${p.fija ? '' : ' data-contextual="menu-pestana"'} aria-label="${p.n}${p.fija ? '' : ', ' + DICE[c]}">${p.n}${lugar(c)}</button>` +
    `${cerrable ? `<button class="pch-cerrar" tabindex="-1" data-cierra="${p.n}" title="Cerrar" aria-label="Cerrar ${p.n}">${icono('cerrar')}</button>` : ''}</div>`
}

function pintarPestanas() {
  const fila = document.querySelector('.pestanas-chat')
  fila.hidden = !pestanas.length // solo el Director: no hace falta la fila
  const director = { n: 'Director', fija: true }
  const mas = (n, leer) => `<button class="pch-mas" data-abre="menu-mas" aria-haspopup="menu" title="Las demás pestañas" aria-label="${n} pestañas más${leer ? ', con algo sin leer' : ''}">+${n}${leer ? '<span class="punto acento"></span>' : ''}</button>`
  // Entran las primeras; la elegida se ve siempre, en el último lugar si no le tocaba.
  let k = pestanas.length
  let fuera = []
  for (; k >= 0; k--) {
    let dentro = pestanas.slice(0, k)
    const elegida = pestanas.find((p) => p.n === chat)
    if (elegida && !dentro.includes(elegida)) dentro = [...dentro.slice(0, -1), elegida]
    fuera = pestanas.filter((p) => !dentro.includes(p))
    fila.innerHTML = [director, ...dentro].map(pestana).join('') + (fuera.length ? mas(fuera.length, fuera.some((p) => como(p) === 'leer')) : '')
    if (fila.scrollWidth <= fila.clientWidth) break
  }
  document.getElementById('menu-mas').innerHTML = fuera.map((p) =>
    `<button role="menuitem" data-chat="${p.n}"><span class="principal-fila"><span class="titulo-fila">${p.n}</span><span class="detalle">${TITULOS[p.n][0]}</span></span>${lugar(como(p))}</button>`).join('')
}

// Reemplaza a la de hilos.js, que la llama al frenar, al pausar y con Hablarle.
function pintarChat() {
  const panel = document.querySelector('.panel-conversacion')
  if (chat !== 'Director') {
    const p = pestanas.find((x) => x.n === chat)
    if (p) p.sinLeer = false
    else pestanas = [{ n: chat, e: '' }, ...pestanas] // Hablarle a uno cerrado lo vuelve a abrir
  }
  const c = CHATS[chat]
  const [titulo, detalle] = TITULOS[chat]
  panel.querySelector('.nombre-conv').innerHTML = `<b title="${titulo}">${titulo}</b><span>${detalle}</span>`
  panel.querySelector('.mensajes').innerHTML = typeof c === 'string' ? c : (c[frenado ? 'frenado' : ESTADO] ?? c.normal)
  panel.querySelector('textarea').placeholder = chat === 'Director' ? 'Escribe al Director…' : `Escribe a ${chat}…`
  panel.querySelector('.boton.principal').hidden = chat !== 'Director' || frenado
  pintarPestanas()
}
function cerrarPestana(n) {
  pestanas = pestanas.filter((p) => p.n !== n)
  if (chat === n) chat = 'Director'
  pintarChat()
}

{
  const panel = document.querySelector('.panel-conversacion')
  panel.querySelector('.hl-quien').outerHTML = '<div class="nombre-conv"></div>'
  document.getElementById('menu-quien').remove()
  panel.insertAdjacentHTML('afterbegin', '<div class="pestanas-chat" role="tablist" aria-label="Con quién hablas"></div>')
  panel.insertAdjacentHTML('beforeend', '<div class="menu lista-menu" id="menu-mas" role="menu"></div><div class="menu" id="menu-pestana" role="menu"></div>')
}
document.addEventListener('click', (e) => {
  const x = e.target.closest('[data-cierra]')
  if (x) cerrarPestana(x.dataset.cierra)
  if (e.target.closest('[data-cierra-leidas]')) {
    pestanas = pestanas.filter((p) => como(p) || p.n === chat)
    pintarChat()
  }
})
// Antes que el de piezas.js, que abre el menú con el tamaño que tenga.
document.addEventListener('contextmenu', (e) => {
  const n = e.target.closest('.pch [data-chat]')?.dataset.chat
  if (!n || n === 'Director') return
  const c = como(pestanas.find((p) => p.n === n))
  document.getElementById('menu-pestana').innerHTML = `<button role="menuitem" data-hilo="${n}">Ver en Frentes</button><hr>` +
    `<button role="menuitem" data-cierra="${n}"${c === 'trabaja' || c === 'espera' ? ' disabled title="Se puede cerrar cuando termine"' : ''}>Cerrar</button><button role="menuitem" data-cierra-leidas>Cerrar las leídas</button>`
}, true)
document.addEventListener('keydown', (e) => {
  const t = e.target.closest?.('.pch [role="tab"]')
  if (!t) return
  const todas = [...document.querySelectorAll('.pch [role="tab"]')]
  const paso = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
  if (paso) todas[(todas.indexOf(t) + paso + todas.length) % todas.length].click()
  else if (e.key === 'Delete' && t.parentElement.querySelector('.pch-cerrar')) cerrarPestana(t.dataset.chat)
  else return
  document.querySelector('.pch.elegida [role="tab"]').focus()
})
addEventListener('resize', pintarPestanas)
pintarChat()
document.fonts.ready.then(pintarPestanas)
if (document.body.dataset.mas === 'abierto') {
  const b = document.querySelector('.pch-mas')?.getBoundingClientRect()
  if (b) abrirMenu(document.getElementById('menu-mas'), b.left, b.bottom + 4)
}
