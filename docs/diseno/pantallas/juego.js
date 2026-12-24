// La muestra de un juego para el tablero de frentes.js (T-154, D-406): cambia sus datos por los de un juego, suma la
// ruedita de la IA trabajando (varios frentes avanzan a la vez) y dibuja el camino como frentes-b.html.
FRENTES.splice(0, FRENTES.length,
  { nombre: 'Clima', estado: 'En curso', sola: true, trabajando: true,
    preguntas: [['Q-21', '¿Cuál de las tres lluvias queda?', 'decisión']],
    pasos: [
      h('Niebla que tapa la casa de lejos'), h('Viento que mueve el pasto y las ramas'),
      h('Tres lluvias para comparar'),
      { t: 'Elegir la lluvia', e: 'tuya', q: 'Q-21' },
      { t: 'La tormenta: relámpagos y truenos que llegan después de la luz', tam: 'mediano', sola: true },
      { t: 'Que se corte la luz con un rayo cerca', tam: 'chico', sola: true, rama: true },
      { t: 'Meter la lluvia elegida en el juego', tam: 'mediano' } ] },
  { nombre: 'Sonido', estado: 'En curso', sola: true, trabajando: true,
    pasos: [
      h('Pisadas en madera, tierra y agua'),
      { t: 'La lluvia oída desde adentro de la casa', tam: 'mediano', sola: true },
      { t: 'Tres músicas para la noche', tam: 'mediano', sola: true },
      { t: 'Elegir la música de la noche', tam: 'chico' } ] },
  { nombre: 'Mapa', estado: 'En curso', sola: true,
    pasos: [
      h('La casa, con sus dos pisos'), h('El camino al pueblo'),
      { t: 'El sótano y su entrada desde el patio', tam: 'grande', sola: true },
      { t: 'El bosque de atrás de la casa', tam: 'grande' } ] },
  { nombre: 'Historia', estado: 'En curso', sola: true,
    preguntas: [['Q-19', '¿Quién escribió las cartas del sótano?', 'decisión']],
    pasos: [
      h('Quién vive en la casa y por qué vuelve'),
      { t: 'Elegir quién escribió las cartas', e: 'tuya', q: 'Q-19' },
      { t: 'Las seis cartas, en el orden en que se encuentran', tam: 'mediano' },
      { t: 'Poner las cartas en su lugar, cuando Mapa tenga el sótano', tam: 'chico' } ] },
  { nombre: 'Objetos', estado: 'En curso', sola: true,
    pasos: [
      h('Agarrar, mirar de cerca y soltar'),
      { t: 'La linterna, con pilas que se gastan', tam: 'mediano', sola: true },
      { t: 'La mochila, con lugar para ocho cosas', tam: 'mediano', sola: true } ] },
  { nombre: 'Armar el juego', estado: 'En curso', sola: true,
    pasos: [
      h('Una versión que se abre y se recorre'),
      { t: 'Sumar la lluvia y las pisadas a la versión que se juega', tam: 'chico', sola: true },
      { t: 'Guardar la partida y seguirla', tam: 'grande' } ] },
)
POR_EMPEZAR.splice(0, POR_EMPEZAR.length, { nombre: 'Pantallas', empezar: true, pasos: [
  { t: 'El menú de inicio y la pausa', cod: 'T-31' }, { t: 'El mapa que se despliega en la mano', cod: 'T-34' } ] })
ARCHIVADOS.splice(0, ARCHIVADOS.length, ...['Personaje', 'Luz'].map((nombre) =>
  ({ nombre, estado: 'Hecho', archivado: true, pasos: [h('Todo lo de su ruta')] })))

const tarjetaBase = tarjeta
window.tarjeta = (f) => {
  const b = tarjetaBase(f)
  if (f.trabajando)
    b.querySelector('.fs-marcas').insertAdjacentHTML('afterbegin', `<span class="senal verde" title="Una IA trabaja en este frente">${icono('sync')}</span>`)
  return b
}

function senalPaso(p) {
  if (p.e === 'tuya') return `<a class="senal ambar" href="bandeja.html" title="Abrir ${p.q} en la Bandeja">Te espera · ${p.q}</a>`
  return p.sola ? `<span class="senal">${icono('robot')}sola</span>` : ''
}

function tramo(clase, carril1, carril2, html, pie = '') {
  const d = document.createElement('div')
  d.className = `tramo ${clase}`
  const principal = clase.includes('principal')
  d.innerHTML = `<div class="carril ${carril1}">${principal ? '<span class="punto-camino"></span>' : ''}</div>` +
    (principal ? '' : `<div class="carril ${carril2}"><span class="punto-camino"></span></div>`) +
    `<div class="texto-tramo">${html}${pie ? `<span class="fs-pie">${pie}</span>` : ''}</div>`
  return d
}

window.recorrido = (f, zona, abierto = false) => {
  // Con una sola pregunta, en singular, como la app.
  const titulo = zona.parentElement.querySelector('.fs-preguntas .bloque-titulo')
  if (f.preguntas?.length === 1) titulo.firstChild.data = 'Te espera '
  zona.innerHTML = '<div class="camino"></div>'
  const camino = zona.firstChild
  const s = sigue(f)
  const desde = abierto ? 0 : Math.max(0, f.pasos.map((p) => p.e).lastIndexOf('hecho'))
  if (desde) {
    const pl = tramo('principal hecho plegado', 'abajo', '', `<button class="nombre-tramo">${desde} ${desde === 1 ? 'hecho' : 'hechos'} antes</button>`)
    pl.querySelector('.punto-camino').textContent = '+'
    pl.addEventListener('click', () => window.recorrido(f, zona, true))
    camino.append(pl)
  }
  f.pasos.forEach((p, i) => {
    if (i < desde) return
    const clase = p === s && !p.e ? 'foco' : p.e === 'tuya' ? 'espera' : p.e ?? ''
    const pie = [p.tam && !p.e ? `<span>${p.tam}</span>` : '', senalPaso(p)].join('')
    const nombre = `<span class="nombre-tramo">${p.t}</span>`
    const siguePrincipal = f.pasos.slice(i + 1).some((o) => !o.rama)
    if (!p.rama) camino.append(tramo(`principal ${clase}`, `${i > 0 ? 'arriba' : ''} ${siguePrincipal ? 'abajo' : ''}`, '', nombre, pie))
    else camino.append(tramo(`rama ${clase}`, siguePrincipal ? 'sigue' : '', `${f.pasos[i - 1]?.rama ? 'arriba' : 'codo'} ${f.pasos[i + 1]?.rama ? 'abajo' : ''}`, nombre, pie))
  })
  if (!f.pasos.some(pendiente)) zona.insertAdjacentHTML('beforeend', '<p class="fs-gris">Todo hecho por ahora.</p>')
}

armarTablero()
