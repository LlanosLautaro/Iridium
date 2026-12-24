// Los datos de muestra y el dibujo de la sección Frentes (T-339; modulos/paralelo/ux.md › Parte 7). Cada maqueta dice su estado en
// <body data-estado="normal|necesita|frenado|otra-pc|vacia"> y, si abre con un frente, data-hilo="Armas". No guarda nada.
const ESTADO = document.body.dataset.estado ?? 'normal'
const PAUSADO = new Set(ESTADO === 'necesita' ? [] : ['Objetos'])
let frenado = ESTADO === 'frenado'
let elegido = document.body.dataset.hilo ?? ''

// e: hecho, foco, espera, cola o nada (lo que viene).
// Las muestras de una app, con hitos o en operación, llegan de hilos-hitos.js.
const MUESTRA = window.MUESTRA
const HILOS = MUESTRA ? MUESTRA.frentes : ESTADO === 'vacia' ? [] : [
  { n: 'Armas', busca: 'Que cada arma se sienta distinta', pasos: [
    ['Las manos y la linterna', 'hecho'], ['La escopeta', 'foco'], ['El rifle de caza', 'cola'], ['Que las armas se traben con barro', '', 'mediano']],
    encargo: { t: 'La escopeta', partes: [
      ['hecha', 'Preparar el modelo y sus animaciones', '18 min, en su copia'],
      ['espera', 'Meterla en el juego', 'Espera el motor, que lo usa Sonido']],
      mas: [['Se comprueba', 'Dispara, recarga y empuja la cámara, con capturas de cada cosa'], ['No toca', 'La linterna ni los niveles'], ['Entrega', 'escopeta.blend y sus tres sonidos']] } },
  { n: 'Sonido', busca: 'Que la casa se oiga viva', pasos: [
    ['Pisadas en madera, tierra y agua', 'hecho'], ['La lluvia oída desde adentro', 'foco'], ['Tres músicas para la noche', '', 'mediano']],
    encargo: { t: 'La lluvia oída desde adentro', partes: [
      ['hecha', 'Buscar y mezclar las muestras', '11 min, en su copia'], ['anda', 'Meterla en el juego', 'Usa el motor desde las 18:32']],
      mas: [['Se comprueba', 'Al entrar a la casa la lluvia se apaga; al salir, vuelve'], ['No toca', 'Las pisadas'], ['Entrega', 'Seis sonidos']] } },
  { n: 'Clima', busca: 'Que la tormenta dé miedo', pasos: [
    ['Niebla que tapa la casa de lejos', 'hecho'], ['La tormenta: relámpagos y truenos', 'foco'], ['Que se corte la luz con un rayo cerca', 'cola']],
    encargo: { t: 'La tormenta: relámpagos y truenos', partes: [
      ['anda', 'Preparar los relámpagos y sus truenos', 'En su copia desde las 18:25'], ['', 'Meterla en el juego', '']],
      mas: [['Se comprueba', 'El trueno llega después de la luz'], ['No toca', 'La niebla'], ['Entrega', 'Nada que git no guarde']] } },
  { n: 'Mapa', busca: 'La casa, el sótano y el bosque', pasos: [
    ['La casa, con sus dos pisos', 'hecho'], ['El sótano y su entrada desde el patio', 'cola'], ['El bosque de atrás de la casa', '', 'grande']] },
  { n: 'Historia', busca: 'Quién vivió en la casa', q: ['Q-19', '¿Quién escribió las cartas del sótano?'], pasos: [
    ['Quién vive en la casa y por qué vuelve', 'hecho'], ['Las seis cartas del sótano', 'espera']] },
  { n: 'Objetos', busca: 'Lo que se puede agarrar y usar', pasos: [
    ['Agarrar y soltar', 'hecho'], ['La mochila', '', 'mediano']] },
]
const Q19 = '<a href="bandeja.html">espera tu respuesta a Q-19</a>'
const AHORA = {
  normal: {
    trabajando: [['La lluvia oída desde adentro', 'Sonido', 'la mete en el juego', '6 min'], ['La tormenta: relámpagos y truenos', 'Clima', 'la prepara en su copia', '13 min']],
    cola: [['La escopeta', 'Armas', 'lista para entrar al juego, espera el motor'], ['Que se corte la luz con un rayo cerca', 'Clima', 'espera a «La tormenta»'],
      ['Las seis cartas del sótano', 'Historia', Q19], ['El sótano y su entrada desde el patio', 'Mapa', 'espera lugar: trabajan 2 de 2'], ['El rifle de caza', 'Armas', 'espera a «La escopeta»']],
    turnos: [['Carpeta y motor', 'Sonido', 'desde las 18:32', 'Después, Armas']],
  },
  necesita: {
    trabajando: [['La tormenta: relámpagos y truenos', 'Clima', 'la prepara en su copia', '13 min']],
    cola: [['La escopeta', 'Armas', 'lista para entrar al juego, espera que cierres Unreal'], ['El sótano y su entrada desde el patio', 'Mapa', 'espera que cierres Unreal'],
      ['Las seis cartas del sótano', 'Historia', Q19]],
    turnos: [['Carpeta', 'Sonido', 'la detuviste a medias a las 18:40', '']],
  },
}
AHORA.frenado = { trabajando: [], cola: [['La lluvia oída desde adentro', 'Sonido', 'a medias: es la primera en seguir'], ['La tormenta: relámpagos y truenos', 'Clima', 'a medias'], ...AHORA.normal.cola.map((f) => (f[1] === 'Mapa' ? [f[0], f[1], 'lista para empezar'] : f))],
  turnos: [['Carpeta y motor', 'Sonido', 'a medias, los conserva', '']] }
AHORA['otra-pc'] = { trabajando: [], cola: [], turnos: [] }
AHORA.vacia = AHORA['otra-pc']

const pararMuestra = (a) => ({ trabajando: [], cola: [...a.trabajando.map(([t, n]) => [t, n, 'a medias']), ...a.cola], turnos: a.turnos.map(([q, n]) => [q, n, 'a medias, la conserva', '']) })
const datos = () => (MUESTRA ? (frenado ? pararMuestra(MUESTRA.ahora) : MUESTRA.ahora) : frenado ? AHORA.frenado : ESTADO === 'frenado' ? AHORA.normal : AHORA[ESTADO])
const hilo = (n) => HILOS.find((h) => h.n === n)
const de = (n) => n === 'Director' ? n : `<button class="hl-de" data-hilo="${n}">${n}</button>`
const bloque = (titulo, cuenta, html) => `<section class="bloque"><h3 class="bloque-titulo">${titulo}${cuenta ? ` <span class="cuenta">${cuenta}</span>` : ''}</h3>${html}</section>`
const aviso = (clase, ic, titulo, texto, botones) => `<div class="recuadro ${clase}">${icono(ic)}<div class="cuerpo-recuadro"><strong>${titulo}</strong><span>${texto}</span>${botones ? `<div class="acciones-recuadro">${botones}</div>` : ''}</div></div>`
const boton = (t) => `<button class="boton secundario chico">${t}</button>`
const necesita = (t, d, botones) => `<div class="fila con-detalle hl-enc hl-necesita">${icono('aviso')}<span class="principal-fila"><span class="titulo-fila">${t}</span><span class="detalle">${d}</span>${botones ? `<span class="botones">${botones}</span>` : ''}</span></div>`

function fila([t, n, detalle, meta], i, enCola) {
  return `<div class="fila con-detalle hl-enc">${enCola ? `<span class="orden">${i + 1}</span>` : icono('sync', 'ic ruedita')}` +
    `<span class="principal-fila"><span class="titulo-fila">${t}</span><span class="detalle">${de(n)} · ${detalle}</span></span>` +
    `<span class="acciones"><button class="boton solo-icono chico" title="Citar en el chat" aria-label="Citar «${t}» en el chat">${icono('comentar')}</button>` +
    `${enCola ? '' : `<button class="boton sin-fondo chico">Detener</button>`}</span>${meta ? `<span class="meta">${meta}</span>` : ''}</div>`
}

function vistaAhora() {
  if (ESTADO === 'vacia') return '<div class="recuadro vacio"><div class="cuerpo-recuadro"><strong>Todavía no hay frentes</strong><span>Cuéntale al Director qué quieres lograr y él los abre.</span></div></div>'
  if (ESTADO === 'otra-pc') return `${aviso('', 'info', 'Este proyecto se dirige desde la otra PC', 'Aquí puedes hablar con el Director, pero no reparte trabajo.', boton('Dirigir desde esta PC'))}`
  const d = datos()
  let html = ''
  if (ESTADO === 'necesita') html += `<section class="bloque"><h3 class="bloque-titulo">Te necesita <span class="cuenta frena">3</span></h3><div class="filas con-lineas">` +
    necesita('Cierra Unreal cuando puedas', 'Lo abriste a las 18:45 y dos encargos lo esperan.') +
    necesita('«La lluvia oída desde adentro» quedó a medias', 'La detuviste a las 18:40. Hasta que siga o se cierre, nadie más puede cambiar la carpeta del juego.', boton('Que siga') + boton('Que el Director la cierre')) +
    necesita('«La mochila» falló dos veces', 'Objetos no logra que lo agarrado quede en la mano. El Director te dejó tres caminos.', '<a class="boton secundario chico" href="bandeja.html">Responder Q-23</a>') + '</div></section>'
  if (MUESTRA?.necesita) html += `<section class="bloque"><h3 class="bloque-titulo">Te necesita <span class="cuenta frena">${MUESTRA.necesita.length}</span></h3><div class="filas con-lineas">${MUESTRA.necesita.map((n) => necesita(...n)).join('')}</div></section>`
  if (MUESTRA && !d.trabajando.length && !d.cola.length) html += '<p class="gris-3">No hay nada trabajando ni en cola.</p>'
  if (d.trabajando.length) html += bloque('Trabajando', d.trabajando.length, `<div class="filas">${d.trabajando.map((f, i) => fila(f, i)).join('')}</div>`)
  if (d.cola.length) html += bloque(frenado ? 'En cola, frenada' : 'En cola', d.cola.length, `<div class="filas">${d.cola.map((f, i) => fila(f, i, true)).join('')}</div>`)
  if (d.turnos.length) html += bloque('Turnos <span class="info" tabindex="0" aria-label="Qué son los turnos">' + icono('info') + '<span class="globo">La carpeta del proyecto, el motor y las pruebas pesadas las usa un solo frente por vez.</span></span>', '', '<div class="filas">' + d.turnos.map(([q, n, desde, luego]) =>
    `<div class="fila con-detalle hl-enc">${icono('reloj')}<span class="principal-fila"><span class="titulo-fila">${q}</span><span class="detalle">${de(n)} · ${desde}</span></span>${luego ? `<span class="meta">${luego}</span>` : ''}</div>`).join('') + '</div>')
  if (ESTADO === 'normal') html += '<section class="bloque"><button class="boton sin-fondo hl-ver" data-pliega="hechos" aria-expanded="false">3 terminados hoy</button><div class="filas" id="hechos" hidden>' +
    [['Pisadas en madera, tierra y agua', 'Sonido', 'suenan distinto en cada piso; falta la nieve'], ['Las manos y la linterna', 'Armas', 'la linterna parpadea con poca batería'], ['La casa, con sus dos pisos', 'Mapa', 'se recorre entera, sin huecos']]
      .map(([t, n, r]) => `<div class="fila con-detalle hl-enc">${icono('ok')}<span class="principal-fila"><span class="titulo-fila">${t}</span><span class="detalle">${de(n)} · ${r}</span></span></div>`).join('') + '</div></section>'
  return html
}

function camino(h) {
  return '<div class="camino">' + h.pasos.map(([t, e, tam], i) => {
    const clase = e === 'cola' ? '' : e === 'foco' && frenado ? '' : e
    const pie = e === 'cola' ? 'en cola' : e === 'espera' ? `<a class="senal ambar" href="bandeja.html">Te espera · ${h.q[0]}</a>` : tam ?? ''
    return `<div class="tramo principal ${clase}"><div class="carril ${i ? 'arriba' : ''} ${i < h.pasos.length - 1 ? 'abajo' : ''}"><span class="punto-camino"></span></div>` +
      `<div class="texto-tramo"><span class="nombre-tramo">${t}</span>${pie ? `<span class="hl-pie">${pie}</span>` : ''}</div></div>`
  }).join('') + '</div>'
}

function vistaHilo(h) {
  const activo = !PAUSADO.has(h.n)
  const delDirector = h.hito !== undefined || h.suelto
  const IC = { hecha: 'ok', anda: 'sync', espera: 'reloj', '': 'derecha' }
  let html = `<div class="hl-cab"><h2>${h.n}</h2><span class="gris-3">${h.busca}</span>` + (delDirector ? '</div>' : '<span class="derecha">' +
    `<button class="boton sin-fondo" data-chat="${h.n}">${icono('comentar')}Hablarle</button>` +
    `<label class="interruptor"><input type="checkbox" data-pausa="${h.n}"${activo ? ' checked' : ''}><span>${activo ? 'Activo' : 'En pausa'}</span></label></span></div>`)
  if (h.q) html += bloque('Te espera', '', `<div class="filas"><a class="fila" href="bandeja.html"><span class="codigo">${h.q[0]}</span><span class="principal-fila"><span class="titulo-fila">${h.q[1]}</span></span><span class="meta">decisión</span></a></div>`)
  if (h.encargo) html += `<section class="bloque hl-encargo"><h3 class="bloque-titulo">Su encargo de ahora</h3><h4>${h.encargo.t}</h4><ul class="hl-partes">` +
    h.encargo.partes.map(([c, t, d]) => `<li class="${c}">${icono(IC[c], c === 'anda' && !frenado ? 'ic ruedita' : 'ic')}<span>${t}${d ? `<small>${d}</small>` : ''}</span></li>`).join('') +
    `</ul><button class="boton sin-fondo chico hl-ver" data-pliega="mas-encargo" aria-expanded="false">Ver el encargo entero</button>` +
    `<dl class="hl-mas" id="mas-encargo" hidden>${h.encargo.mas.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></section>`
  html += bloque(h.suelto ? 'Trabajo' : 'Camino', '', camino(h))
  if (h.porton) html += bloque('Para cerrarlo', `${h.porton.filter((p) => p[1]).length} de ${h.porton.length}`, `<ul class="hl-partes">${h.porton.map(([t, ok]) => `<li class="${ok ? 'hecha' : ''}">${ok ? icono('ok') : '<span class="ic"></span>'}<span>${t}</span></li>`).join('')}</ul>`)
  if (h.hito !== undefined) return html + `<section class="bloque"><button class="boton sin-fondo hl-ver" data-pliega="todos-hitos" aria-expanded="false">Ver los ${HITOS_ALFA.length} hitos</button><div id="todos-hitos" hidden>${camino({ pasos: HITOS_ALFA.map((t, i) => [t, i < h.hito ? 'hecho' : i === h.hito ? 'foco' : '']) })}</div></section>`
  if (h.suelto) return html
  return html + `<section class="bloque"><a class="boton sin-fondo hl-ver" href="docs.html">${icono('docs')}Lo que sabe este frente</a></section>`
}

function lateral() {
  const d = datos()
  const item = (h) => {
    const pausa = PAUSADO.has(h.n)
    const anda = d.trabajando.find((f) => f[1] === h.n)
    const cola = d.cola.find((f) => f[1] === h.n)
    const sigue = h.pasos.find((p) => p[1] !== 'hecho')
    const linea = anda ? anda[0] : cola ? cola[0] : sigue?.[2]?.startsWith('espera') ? sigue[2][0].toUpperCase() + sigue[2].slice(1) : sigue?.[0] ?? 'Todo hecho'
    return `<button class="fila con-detalle hl-item${pausa ? ' en-pausa' : ''}${elegido === h.n ? ' elegida' : ''}" data-hilo="${h.n}"${elegido === h.n ? ' aria-current="true"' : ''}>` +
      `<span class="principal-fila"><span class="titulo-fila">${h.n}</span><span class="detalle">${linea}</span></span>` +
      `<span class="hl-marcas">${anda ? `<span class="senal verde" title="Trabajando">${icono('sync', 'ic ruedita')}</span>` : ''}${h.q ? '<span class="cuenta frena" title="1 pregunta te espera">1</span>' : ''}</span></button>`
  }
  const delDirector = HILOS.filter((h) => h.hito !== undefined || h.suelto)
  const act = HILOS.filter((h) => !PAUSADO.has(h.n) && !delDirector.includes(h))
  const pau = HILOS.filter((h) => PAUSADO.has(h.n))
  document.getElementById('lista').innerHTML =
    `<div class="filas"><button class="fila hl-item${elegido ? '' : ' elegida'}" data-hilo=""${elegido ? '' : ' aria-current="true"'}><span class="principal-fila"><span class="titulo-fila">Ahora</span></span></button>${delDirector.map(item).join('')}</div>` +
    (act.length ? bloque('Activos', act.length, `<div class="filas">${act.map(item).join('')}</div>`) : '') + (pau.length ? bloque('En pausa', pau.length, `<div class="filas">${pau.map(item).join('')}</div>`) : '')
}

function pintar() {
  const f = document.getElementById('frenar')
  f.hidden = ['vacia', 'otra-pc'].includes(ESTADO)
  f.innerHTML = frenado ? `${icono('seguir')}Reanudar la cola` : `${icono('pausa')}Frenar todo`
  f.className = `boton ${frenado ? 'secundario' : 'sin-fondo'}`
  lateral()
  document.getElementById('detalle').innerHTML = elegido ? vistaHilo(hilo(elegido)) : vistaAhora()
}

// ── La conversación: el Director o un frente, con el selector que hoy cambia entre el proyecto y sus copias (PA-7).
const yo = (t) => `<div class="mensaje-yo">${t}</div>`
const ia = (t, quien = 'Director') => `<div class="mensaje-ia"><div class="quien">${quien}</div><div class="texto-doc conversacion">${t}</div></div>`
const linea = (t, ic = 'atomo') => `<div class="linea-iridium">${icono(ic)}<span>${t}</span></div>`
const nota = (n, t, destino) => `<div class="mensaje-nota"><div class="quien"><span class="perfil">${n[0]}</span>Nota de ${n}</div><p>${t}</p>${destino ? `<span class="destino">${destino}</span>` : ''}</div>`
const CHATS = {
  Director: {
    normal: yo('Quiero la escopeta, y que la lluvia suene distinto bajo techo') +
      ia('<p>Armas prepara la escopeta y Sonido, la lluvia. Sonido entra primero al juego porque es más corta.</p>') +
      linea('Armas terminó de preparar «La escopeta» y espera el motor.') +
      nota('Clima', 'La puerta del patio queda abierta cuando empieza la tormenta y entra lluvia a la cocina.', 'El Director la pasó a Mapa, después de «El sótano».') +
      '<div class="linea-corte">Chat nuevo · sigue con Opus</div>' +
      ia('<p>Van dos en marcha y cinco en cola. De ti falta decidir quién escribió las cartas (Q-19).</p>'),
    necesita: linea('Unreal está abierto y dos encargos lo esperan.') + linea('«La mochila» quedó frenada por segunda vez.') +
      ia('<p>No la lanzo otra vez sin ti: te dejé tres caminos en Q-23. Mientras tengas Unreal abierto sigo con lo que no lo necesita: la tormenta.</p>'),
    frenado: linea('Frenaste todo a las 18:41. Nada se perdió: dos encargos quedaron a medias y siguen primero.', 'pausa'),
    'otra-pc': yo('¿Cómo va la tormenta?') + ia('<p>Según lo último que subió la otra PC, Clima terminó los relámpagos y le faltan los truenos.</p>'),
    vacia: ia('<p>Cuéntame qué quieres lograr primero. Yo lo reparto en frentes y te digo cuáles abrí.</p>'),
  },
  Armas: yo('El mango más corto') + ia('<p>Lo acorté un tercio y ajusté la mano izquierda. Como cambia cómo se agarra, le avisé al Director.</p>', 'Armas') +
    linea('Espera el motor, que lo usa Sonido. Iridium le avisa cuando le toque.', 'reloj'),
}
if (MUESTRA) CHATS.Director = { normal: ia(MUESTRA.chat[0]), frenado: linea('Frenaste todo a las 18:41. Nada se perdió.', 'pausa') }
let chat = document.body.dataset.chat ?? 'Director'
function pintarChat() {
  const panel = document.querySelector('.panel-conversacion')
  const c = CHATS[chat]
  panel.querySelector('.mensajes').innerHTML = typeof c === 'string' ? c : c ? c[frenado ? 'frenado' : ESTADO] ?? c.normal : linea(`Su próximo encargo todavía no empezó. Si le escribes, lo atiende primero.`, 'info')
  panel.querySelector('.hl-quien span').textContent = chat
  panel.querySelector('textarea').placeholder = chat === 'Director' ? 'Escribe al Director…' : `Escribe a ${chat}…`
  panel.querySelector('.boton.principal')?.toggleAttribute('hidden', chat !== 'Director' || frenado || ESTADO === 'otra-pc')
  const d = datos()
  document.getElementById('menu-quien').innerHTML = ['Director', ...HILOS.filter((h) => h.hito === undefined && !h.suelto).map((h) => h.n)].map((n) =>
    `<button role="menuitemradio" aria-checked="${n === chat}" data-chat="${n}"${n === chat ? ' class="actual"' : ''}><span class="principal-fila"><span class="titulo-fila">${n}</span></span>` +
    `${d.trabajando.some((f) => f[1] === n) ? '<span class="senal verde">Trabajando</span>' : hilo(n)?.q ? '<span class="senal ambar">Te espera</span>' : PAUSADO.has(n) ? '<span class="senal">En pausa</span>' : ''}</button>`).join('')
}
{
  const panel = document.querySelector('.panel-conversacion')
  panel.querySelector('.nombre-conv').outerHTML = `<div class="hl-quien"><button class="boton sin-fondo" data-abre="menu-quien" aria-haspopup="menu" title="Con quién hablas"><span></span>${icono('abajo')}</button></div>`
  panel.insertAdjacentHTML('beforeend', '<div class="menu lista-menu" id="menu-quien" role="menu"></div>')
}

document.addEventListener('click', (e) => {
  const c = e.target.closest('[data-chat]')
  if (c && c !== document.body) { chat = c.dataset.chat; pintarChat(); return }
  const h = e.target.closest('[data-hilo]')
  if (h && h !== document.body) { elegido = h.dataset.hilo; pintar(); return }
  if (e.target.closest('#frenar')) { frenado = !frenado; pintar(); pintarChat() }
})
document.addEventListener('change', (e) => {
  const n = e.target.dataset.pausa
  if (!n) return
  if (e.target.checked) PAUSADO.delete(n)
  else PAUSADO.add(n)
  pintar()
  pintarChat()
})
pintar()
pintarChat()
