// Quién trabaja y qué está en la fila: datos de muestra y dibujo. <body data-fila="pestanas|boton"> elige cómo se ve la fila en el
// chat. La fila se ordena con las flechas y «Empezar ya» pasa uno de la cola a trabajar. No guarda nada.
const EN_BOTON = document.body.dataset.fila === 'boton'
let chat = 'Director'
let trabajan = [{ f: 'Buscador', t: 'Buscar sin tildes', d: 'desde las 18:32', chat: 'La búsqueda ya encuentra «cancion» y «canción». Sigo con los resultados repetidos.' }]
const programas = [{ f: 'Fotos', t: 'Achicar las fotos al guardarlas', que: 'Sus pruebas', van: 6, suele: 8, chat: 'Lancé las pruebas. Cuando terminen sigo con lo que digan.' }]
let fila = [
  { f: 'Avisos', t: 'Avisar antes de que venza', d: 'pidió las pruebas a las 18:21', chat: 'Ya está el aviso. Me falta probarlo con la app abierta.' },
  { f: 'Exportar', t: 'Guardar la lista en PDF', d: 'pidió las pruebas a las 18:27', chat: 'El PDF sale con las fotos. Me faltan las pruebas.' },
  { f: 'Ajustes', t: 'Elegir el tamaño de la letra', d: 'pidió las pruebas a las 18:30', chat: 'Los tres tamaños ya se guardan. Me faltan las pruebas.' },
]
let cola = [
  { f: 'Ayuda', t: 'La guía de la primera vez', d: 'cuando la fila baje de 3' },
  { f: 'Cuentas', t: 'Entrar con dos cuentas', d: 'después de «Buscar sin tildes»' },
  { f: 'Fotos', t: 'Recortar una foto', d: 'a mano: lo empieza el Director', mano: true },
]
const leidos = [{ f: 'Lista', t: 'Ordenar la lista a mano', sinLeer: true, chat: 'La lista ya se ordena arrastrando. Quedó en el proyecto.' }]

const gira = icono('sync', 'ic ruedita')
const nro = (i) => `${i + 1}.º`
const deFila = (f) => fila.findIndex((x) => x.f === f)
const estadoDe = (f) => {
  if (trabajan.some((x) => x.f === f)) return { e: 'trabaja', dice: 'La IA está trabajando' }
  const p = programas.find((x) => x.f === f)
  if (p) return { e: 'programa', p, dice: `Corren sus pruebas hace ${p.van} min; suelen tardar ${p.suele}. La IA está apagada y vuelve sola` }
  const i = deFila(f)
  if (i >= 0) return { e: 'fila', i, dice: `${nro(i)} en la fila de las pruebas. La IA está apagada y vuelve sola cuando le toque` }
  return { e: '', dice: 'Terminó' }
}

function pestana(f, sinLeer) {
  const s = estadoDe(f)
  const lugar = s.e === 'trabaja' ? `<span class="pch-lugar">${gira}</span>`
    : s.e === 'programa' ? `<span class="pch-lugar es-min">${icono('scripts')}<span class="es-num">${s.p.van} min</span></span>`
    : s.e === 'fila' ? `<span class="pch-lugar es-ancho"><span class="es-num">${nro(s.i)}</span></span>`
    : sinLeer ? '<span class="pch-lugar"><span class="punto acento"></span></span>' : ''
  return `<div role="presentation" class="pch${f === chat ? ' elegida' : ''}${sinLeer ? ' sin-leer' : ''}${s.e === 'fila' ? ' en-fila' : ''}">` +
    `<button role="tab" aria-selected="${f === chat}" data-chat="${f}" title="${f === 'Director' ? 'El chat del proyecto' : s.dice}">${f}${lugar}</button></div>`
}

function pintarChat() {
  const panel = document.querySelector('.panel-conversacion')
  const deBoton = EN_BOTON ? fila.filter((x) => x.f === chat) : fila
  panel.querySelector('.pestanas-chat').innerHTML = ['Director', ...trabajan.map((x) => x.f), ...programas.map((x) => x.f)].map((f) => pestana(f)).join('') +
    leidos.map((x) => pestana(x.f, x.sinLeer)).join('') +
    (!EN_BOTON && fila.length ? '<span class="es-corte"></span>' : '') + deBoton.map((x) => pestana(x.f)).join('') +
    (EN_BOTON && fila.length ? `<button class="boton sin-fondo chico es-boton-fila" data-abre="menu-fila">En la fila <span class="es-num">${fila.length}</span></button>` : '')
  document.getElementById('menu-fila').innerHTML = fila.map((x, i) =>
    `<button role="menuitem" data-chat="${x.f}"><span class="principal-fila"><span class="titulo-fila"><span class="es-num">${nro(i)}</span>${x.f}</span><span class="detalle">${x.t}</span></span></button>`).join('')
  const todo = [...trabajan, ...programas, ...fila, ...leidos].find((x) => x.f === chat)
  const s = estadoDe(chat)
  panel.querySelector('.nombre-conv').innerHTML = chat === 'Director' ? '<b>Las pruebas y la fila</b><span>Hoy, 18:38</span>' : `<b>${todo.t}</b>`
  panel.querySelector('textarea').placeholder = chat === 'Director' ? 'Escribe al Director…' : `Escribe a ${chat}…`
  const linea = s.e === 'trabaja' || !s.e ? '' : `<div class="linea-iridium">${icono(s.e === 'fila' ? 'reloj' : 'scripts')}<span>${s.dice}.</span></div>`
  panel.querySelector('.mensajes').innerHTML = chat === 'Director'
    ? `<div class="mensaje-yo">¿Qué está trabajando ahora?</div><div class="mensaje-ia"><div class="quien">Director</div><div class="texto-doc conversacion"><p>Una sola IA: Buscador. Fotos corre sus pruebas y ${fila.length} esperan que terminen. Pasé Avisos al primer lugar porque lo suyo es corto.</p></div></div>`
    : `<div class="mensaje-ia"><div class="quien">${chat}</div><div class="texto-doc conversacion"><p>${todo.chat}</p></div></div>${linea}`
}

const btn = (ic, t, d) => `<button class="boton solo-icono chico" title="${t}" aria-label="${t}" ${d}>${icono(ic)}</button>`
const renglon = (marca, x, detalle, acciones = '') => `<div class="fila con-detalle hl-enc">${marca}<span class="principal-fila"><span class="titulo-fila">${x.t}</span><span class="detalle"><button class="hl-de">${x.f}</button> · ${detalle}</span></span>${acciones ? `<span class="acciones">${acciones}</span>` : ''}</div>`
const bloque = (t, n, c) => `<section class="bloque"><h3 class="bloque-titulo">${t} <span class="cuenta">${n}</span></h3>${c}</section>`
const mover = (que, i, n) => `${i ? btn('subir', 'Pasar antes', `data-mueve="${que},${i},-1"`) : ''}${i < n - 1 ? btn('descargar', 'Pasar después', `data-mueve="${que},${i},1"`) : ''}`

function pintarAhora() {
  document.getElementById('detalle').innerHTML =
    bloque('Trabajando', trabajan.length, `<div class="filas">${trabajan.map((x) => renglon(gira, x, x.d)).join('')}</div>`) +
    bloque('Corre un programa', programas.length, `<div class="filas">${programas.map((x) => `<div class="fila con-detalle hl-enc">${icono('scripts')}<span class="principal-fila"><span class="titulo-fila">${x.t}</span><span class="detalle"><button class="hl-de">${x.f}</button> · ${x.que}, hace ${x.van} min; suelen tardar ${x.suele}</span><div class="es-avance" role="progressbar" aria-valuenow="${x.van}" aria-valuemax="${x.suele}" aria-label="Las pruebas"><span style="width:${(100 * x.van) / x.suele}%"></span></div></span></div>`).join('')}</div>`) +
    (fila.length ? bloque('En la fila de las pruebas', fila.length, `<div class="es-turno">Su IA está apagada. Vuelve sola cuando le toca.</div><div class="filas">${fila.map((x, i) => renglon(`<span class="orden">${i + 1}</span>`, x, x.d, mover('fila', i, fila.length))).join('')}</div>`) : '') +
    (cola.length ? bloque('Por empezar', cola.length, `<div class="filas">${cola.map((x, i) => renglon(`<span class="orden">${i + 1}</span>`, x, x.d, mover('cola', i, cola.length) + `<button class="boton sin-fondo chico" data-ya="${i}">Empezar ya</button>`)).join('')}</div>`) : '')
}

function pintarLista() {
  const item = (f) => {
    const s = estadoDe(f)
    const c = cola.find((x) => x.f === f)
    const x = [...trabajan, ...programas, ...fila].find((y) => y.f === f)
    const marca = s.e === 'trabaja' ? `<span class="senal verde">${gira}</span>` : s.e === 'programa' ? `<span class="senal">${icono('scripts')}</span>` : s.e === 'fila' ? `<span class="es-num">${nro(s.i)}</span>` : ''
    return `<button class="fila con-detalle hl-item" title="${s.e ? s.dice : c ? 'Por empezar' : s.dice}"><span class="principal-fila"><span class="titulo-fila">${f}</span><span class="detalle">${(x ?? c)?.t ?? 'Todo hecho'}</span></span><span class="hl-marcas">${marca}</span></button>`
  }
  document.getElementById('lista').innerHTML = `<div class="filas"><button class="fila hl-item elegida" aria-current="true"><span class="principal-fila"><span class="titulo-fila">Ahora</span></span></button></div>` +
    bloque('Activos', 8, `<div class="filas">${['Buscador', 'Fotos', 'Avisos', 'Exportar', 'Ajustes', 'Ayuda', 'Cuentas', 'Lista'].map(item).join('')}</div>`)
}

function pintarMarco() {
  document.querySelector('.barra-proyectos').innerHTML =
    `<a class="proy elegido" href="#" title="1 IA trabajando">${gira}Alfa<span class="cerrar">${icono('cerrar')}</span></a>` +
    `<a class="proy" href="#" title="Nadie trabaja: 2 en la fila de las pruebas">${icono('reloj')}Beta <span class="es-num">2</span><span class="cerrar">${icono('cerrar')}</span></a>`
  const barra = document.querySelector('.estado-barra')
  barra.querySelector('.es-marcas')?.remove()
  barra.insertAdjacentHTML('afterbegin', `<span class="es-marcas" style="display:contents"><span class="senal verde" title="Las IA encendidas en toda la PC">${icono('robot')}${trabajan.length}</span>` +
    `<span class="senal es-quieto" title="Programas de los encargos corriendo">${icono('scripts')}${programas.length}</span>` +
    `<span class="senal es-quieto" title="Esperan un turno: no hay ninguna IA encendida en ellos">${icono('reloj')}${fila.length + 2} en la fila</span></span>`)
}

const pintar = () => { pintarLista(); pintarAhora(); pintarChat(); pintarMarco() }
{
  const panel = document.querySelector('.panel-conversacion')
  panel.querySelector('.boton.principal')?.remove()
  panel.insertAdjacentHTML('afterbegin', '<div class="pestanas-chat" role="tablist" aria-label="Con quién hablas"></div>')
  panel.insertAdjacentHTML('beforeend', '<div class="menu lista-menu" id="menu-fila" role="menu"></div>')
}
document.addEventListener('click', (e) => {
  const c = e.target.closest('[data-chat]')
  if (c && c !== document.body) chat = c.dataset.chat
  const m = e.target.closest('[data-mueve]')
  if (m) {
    const [que, i, d] = m.dataset.mueve.split(',')
    const l = que === 'fila' ? fila : cola
    l.splice(+i + +d, 0, ...l.splice(+i, 1))
  }
  const y = e.target.closest('[data-ya]')
  if (y) trabajan = [...trabajan, { ...cola.splice(+y.dataset.ya, 1)[0], d: 'recién', chat: 'Empiezo.' }]
  if (c || m || y) pintar()
})
pintar()
