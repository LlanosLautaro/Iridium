// «Enlaces» (T-283): mientras su sección está a la vista, cada enlace que se copia se anota en una lista, el más nuevo
// arriba, sin miniatura. Después se recorren de a uno («Abrir el siguiente» o el de cada fila, que los marca vistos), se
// clasifican por proyecto y se les deja una nota. Todo queda guardado en esta PC (`$.guardar`), no en el proyecto.
// Lee el portapapeles solo con su sección a la vista (Iridium no se lo da escondido): fuera de esta pantalla no anota.
// Los resúmenes y etiquetas de cada enlace los escribe la IA en `resumenes.json` (gitignorado, `tools/enlaces.mjs`);
// acá se muestran debajo de cada fila. Ahí puede proponer también un proyecto (`destino`), que se pone solo en los
// enlaces sin clasificar.
import {
  aplicarDestinos,
  clave,
  destinosConCuenta,
  direccionesDe,
  filtrar,
  hace,
  partes,
  resumenesDe,
  sumar,
  tonoDe,
} from './logica.js'

/** Cada cuánto mira lo copiado: leerlo es barato y así se anota casi al copiar. */
const CADA_MS = 300

/** Lo que escribe la IA, relativo al proyecto (en `lee` de la ficha). */
const RESUMENES = '.iridium/plugins/enlaces/resumenes.json'

const estado = {
  lista: [],
  /** clave(url) → { resumen, etiquetas }, de `resumenes.json`. */
  resumenes: new Map(),
  destinos: [],
  pausado: false,
  filtroEstado: 'por-ver',
  filtroDestino: '*',
  /** Lo último leído del portapapeles: lo que ya estaba al abrir la sección no se anota. */
  ultimo: undefined,
  resaltado: null,
  editandoNota: null,
  eligiendoDestino: null,
  aviso: '',
  listaPendiente: false,
  /** Ya se leyó lo guardado: antes, lo propuesto por la IA espera (si no, se guardaría sobre una lista vacía). */
  cargada: false,
}

let $ = null
let leyendo = false
let reloj = null
let relojAviso = null

const el = (html) => {
  const t = document.createElement('template')
  t.innerHTML = html.trim()
  return t.content.firstElementChild
}

async function guardar() {
  await $.guardar('enlaces', estado.lista)
  await $.guardar('destinos', estado.destinos)
}

function avisar(texto) {
  estado.aviso = texto
  const a = document.getElementById('aviso')
  if (a) a.textContent = texto
  clearTimeout(relojAviso)
  relojAviso = setTimeout(() => {
    estado.aviso = ''
    const b = document.getElementById('aviso')
    if (b) b.textContent = ''
  }, 4000)
}

// ───────── El sonido al anotar ─────────

let audio = null

/**
 * Lo que suena al copiar, para saber sin mirar Iridium (se copia desde el navegador): un «tic» que sube si anotó algo
 * nuevo, un «toc» grave de dos golpes si ya estaba en la lista. Sin salida de audio no pasa nada: el sonido es un extra.
 */
const NOTAS = {
  nuevo: [
    [880, 0],
    [1320, 0.07],
  ],
  repetido: [
    [440, 0],
    [330, 0.09],
  ],
}

function sonar(cual) {
  // Las pruebas con la app abierta cuentan lo que sonó.
  globalThis.sonidosEnlaces ??= []
  globalThis.sonidosEnlaces.push(cual)
  try {
    audio ??= new AudioContext()
    if (audio.state === 'suspended') void audio.resume()
    const ahora = audio.currentTime + 0.02
    for (const [hz, desde] of NOTAS[cual]) {
      const osc = audio.createOscillator()
      const vol = audio.createGain()
      osc.type = cual === 'nuevo' ? 'sine' : 'triangle'
      osc.frequency.setValueAtTime(hz, ahora + desde)
      vol.gain.setValueAtTime(0.0001, ahora + desde)
      vol.gain.exponentialRampToValueAtTime(0.15, ahora + desde + 0.01)
      vol.gain.exponentialRampToValueAtTime(0.0001, ahora + desde + 0.18)
      osc.connect(vol).connect(audio.destination)
      osc.start(ahora + desde)
      osc.stop(ahora + desde + 0.22)
    }
  } catch {
    // Sin audio.
  }
}

// ───────── El portapapeles ─────────

async function mirar() {
  if (leyendo || estado.pausado) return
  leyendo = true
  try {
    const texto = await $.portapapeles()
    if (estado.ultimo === undefined) {
      estado.ultimo = texto
      // Recién abierta o de vuelta a la vista (la sección queda montada y Iridium no manda «mostrar»): con los
      // resúmenes que la IA haya sumado mientras tanto.
      if (await cargarResumenes()) dibujarLista()
      return
    }
    if (texto === estado.ultimo) return
    estado.ultimo = texto
    const urls = direccionesDe(texto)
    if (urls.length === 0) return
    const r = sumar(estado.lista, urls)
    if (r.nuevas.length > 0) {
      estado.lista = r.lista
      // Primero se oye y se ve; guardar (al disco) va después, sin hacer esperar.
      sonar('nuevo')
      // Lo recién anotado se ve aunque el filtro de destino lo escondiera.
      if (estado.filtroDestino !== '*' && estado.filtroDestino !== '') estado.filtroDestino = '*'
      if (estado.filtroEstado === 'vistos') estado.filtroEstado = 'por-ver'
      avisar(
        r.nuevas.length === 1
          ? `Anotado: ${partes(r.nuevas[0].url).sitio}`
          : `Anotados ${r.nuevas.length} enlaces`,
      )
      dibujarTodo()
      await guardar()
    } else {
      sonar('repetido')
      const ya = estado.lista.find((e) => clave(e.url) === clave(r.repetidas[0]))
      if (ya) estado.resaltado = ya.id
      avisar('Ese enlace ya estaba en la lista')
      dibujarLista()
    }
  } catch {
    // Con la sección escondida Iridium no lo da. Lo que se copie mientras tanto no se anota: al volver, lo que haya
    // copiado es el punto de partida, como al abrirla.
    estado.ultimo = undefined
  } finally {
    leyendo = false
  }
}

// ───────── Lo que hace cada botón ─────────

async function abrir(id) {
  const e = estado.lista.find((x) => x.id === id)
  if (!e) return
  await $.abrir(e.url)
  e.visto = true
  estado.resaltado = id
  await guardar()
  dibujarTodo()
}

async function abrirSiguiente() {
  const siguientes = filtrar(estado.lista, 'por-ver', estado.filtroDestino)
  // De a uno, en el orden en que se copiaron: el más viejo sin ver primero.
  const e = siguientes[siguientes.length - 1]
  if (!e) {
    avisar('No queda ninguno por ver')
    return
  }
  await abrir(e.id)
  document.querySelector(`[data-id="${e.id}"]`)?.scrollIntoView({ block: 'nearest' })
}

async function marcar(id, visto) {
  const e = estado.lista.find((x) => x.id === id)
  if (!e) return
  e.visto = visto
  await guardar()
  dibujarTodo()
}

async function quitar(id) {
  estado.lista = estado.lista.filter((x) => x.id !== id)
  await guardar()
  dibujarTodo()
}

async function ponerDestino(id, destino) {
  const e = estado.lista.find((x) => x.id === id)
  if (!e) return
  const d = destino.trim()
  if (d && !estado.destinos.includes(d)) estado.destinos.push(d)
  e.destino = d
  estado.eligiendoDestino = null
  await guardar()
  dibujarTodo()
}

async function ponerNota(id, nota) {
  const e = estado.lista.find((x) => x.id === id)
  if (!e) return
  e.nota = nota.trim()
  estado.editandoNota = null
  await guardar()
  dibujarLista()
}

async function borrarVistos() {
  const vistos = estado.lista.filter((e) => e.visto).length
  if (vistos === 0) return
  const si = await $.confirmar({
    texto: vistos === 1 ? '¿Borrar el enlace visto?' : `¿Borrar los ${vistos} enlaces vistos?`,
    detalle: 'Los que faltan ver quedan en la lista.',
    boton: 'Borrar',
    peligro: true,
  })
  if (!si) return
  estado.lista = estado.lista.filter((e) => !e.visto)
  await guardar()
  dibujarTodo()
}

async function quitarDestino(d) {
  estado.destinos = estado.destinos.filter((x) => x !== d)
  estado.filtroDestino = '*'
  await guardar()
  dibujarTodo()
}

// ───────── El dibujo ─────────

function dibujarEsqueleto() {
  document.body.innerHTML = ''
  document.body.append(
    el(`
      <div class="enlaces">
        <div class="cab-enlaces">
          <label class="interruptor"><input type="checkbox" id="capturando"><span id="texto-capturando"></span></label>
          <span class="senal verde" id="aviso" aria-live="polite"></span>
          <span class="derecha"><button class="boton principal" id="siguiente">Abrir el siguiente</button></span>
        </div>
        <div class="filtros" id="filtros-estado" role="group" aria-label="Qué enlaces ver"></div>
        <div class="filtros en-linea" id="filtros-destino" role="group" aria-label="De qué proyecto"></div>
        <div class="filas con-lineas" id="lista"></div>
        <div class="pie-enlaces" id="pie"></div>
      </div>`),
  )
  const cap = document.getElementById('capturando')
  cap.onchange = async () => {
    estado.pausado = !cap.checked
    // Al volver a capturar, lo que quedó copiado mientras estaba en pausa no se anota.
    estado.ultimo = undefined
    await $.guardar('pausado', estado.pausado)
    dibujarCabecera()
  }
  document.getElementById('siguiente').onclick = () => abrirSiguiente()
}

function dibujarCabecera() {
  const cap = document.getElementById('capturando')
  cap.checked = !estado.pausado
  document.getElementById('texto-capturando').textContent = estado.pausado
    ? 'En pausa: lo que copies no se anota'
    : 'Anotando lo que copies mientras ves esta pantalla'
  document.getElementById('aviso').textContent = estado.aviso
  const porVer = filtrar(estado.lista, 'por-ver', estado.filtroDestino).length
  document.getElementById('siguiente').disabled = porVer === 0
}

function botonFiltro(texto, cuenta, elegido, alTocar) {
  const b = el(`<button class="filtro"><span></span><span class="cuenta"></span></button>`)
  b.firstElementChild.textContent = texto
  b.lastElementChild.textContent = String(cuenta)
  if (elegido) b.classList.add('elegido')
  b.setAttribute('aria-pressed', String(elegido))
  b.onclick = alTocar
  return b
}

function dibujarFiltros() {
  const fe = document.getElementById('filtros-estado')
  fe.innerHTML = ''
  const deDestino = filtrar(estado.lista, 'todos', estado.filtroDestino)
  for (const [k, texto] of [
    ['por-ver', 'Por ver'],
    ['vistos', 'Vistos'],
    ['todos', 'Todos'],
  ]) {
    fe.append(
      botonFiltro(texto, filtrar(deDestino, k, '*').length, estado.filtroEstado === k, () => {
        estado.filtroEstado = k
        dibujarTodo()
      }),
    )
  }
  const fd = document.getElementById('filtros-destino')
  fd.innerHTML = ''
  const deEstado = filtrar(estado.lista, estado.filtroEstado, '*')
  fd.append(
    botonFiltro('Todos los proyectos', deEstado.length, estado.filtroDestino === '*', () => {
      estado.filtroDestino = '*'
      dibujarTodo()
    }),
  )
  for (const [d] of destinosConCuenta(estado.lista, estado.destinos)) {
    fd.append(
      botonFiltro(
        d === '' ? 'Sin clasificar' : d,
        filtrar(deEstado, 'todos', d).length,
        estado.filtroDestino === d,
        () => {
          estado.filtroDestino = d
          dibujarTodo()
        },
      ),
    )
  }
}

function selectorDestino(e) {
  const s = el(`<select class="selector sin-borde chico" aria-label="De qué proyecto"></select>`)
  const opcion = (valor, texto) => {
    const o = document.createElement('option')
    o.value = valor
    o.textContent = texto
    if (valor === e.destino) o.selected = true
    s.append(o)
  }
  opcion('', 'Sin clasificar')
  for (const d of [...estado.destinos].sort((a, b) => a.localeCompare(b, 'es'))) opcion(d, d)
  if (e.destino && !estado.destinos.includes(e.destino)) opcion(e.destino, e.destino)
  opcion('\u0000otro', 'Otro proyecto…')
  s.onchange = () => {
    if (s.value === '\u0000otro') {
      estado.eligiendoDestino = e.id
      dibujarLista()
      document.querySelector(`[data-id="${e.id}"] .campo`)?.focus()
      return
    }
    ponerDestino(e.id, s.value)
  }
  return s
}

function campoEnFila(_e, valor, placeholder, alGuardar, alCancelar) {
  const c = el(`<input class="campo chico">`)
  c.value = valor
  c.placeholder = placeholder
  let hecho = false
  c.onkeydown = (ev) => {
    // Se suelta el foco antes de redibujar: con el campo enfocado, la lista espera a que se termine de escribir.
    if (ev.key === 'Enter') {
      hecho = true
      c.blur()
      alGuardar(c.value)
    } else if (ev.key === 'Escape') {
      hecho = true
      c.blur()
      alCancelar()
    }
  }
  c.onblur = () => {
    if (!hecho) alGuardar(c.value)
  }
  return c
}

function fila(e) {
  const { sitio, resto } = partes(e.url)
  const f = el(`
    <div class="fila con-detalle">
      <label class="casilla por-hacer" title="Visto"><input type="checkbox"><span></span></label>
      <span class="principal-fila">
        <span class="titulo-fila"><a class="sitio" href="#"></a><span class="resto"></span></span>
        <span class="detalle"></span>
      </span>
      <span class="destino"></span>
      <span class="acciones siempre"></span>
    </div>`)
  f.dataset.id = e.id
  if (e.visto) f.classList.add('visto')
  if (estado.resaltado === e.id) f.classList.add('elegida')
  const casilla = f.querySelector('input')
  casilla.checked = e.visto
  casilla.setAttribute('aria-label', e.visto ? 'Visto' : 'Por ver')
  casilla.onchange = () => marcar(e.id, casilla.checked)
  const a = f.querySelector('.sitio')
  a.textContent = sitio
  a.title = e.url
  a.onclick = (ev) => {
    ev.preventDefault()
    abrir(e.id)
  }
  f.querySelector('.resto').textContent = resto ? ` ${resto}` : ''
  const det = f.querySelector('.detalle')
  det.textContent = [hace(e.cuando), e.nota].filter(Boolean).join(' · ')
  det.title = e.url
  const r = estado.resumenes.get(clave(e.url))
  if (r) {
    const res = el(`<span class="resumen-enlace"></span>`)
    res.textContent = r.resumen
    det.before(res)
    if (r.etiquetas.length > 0) {
      const chips = el(`<span class="etiquetas-enlace"></span>`)
      for (const t of r.etiquetas) {
        const chip = el(`<span class="etiqueta-enlace tono-${tonoDe(t)}"></span>`)
        chip.textContent = t.trim()
        chips.append(chip)
      }
      det.after(chips)
    }
  }

  const dest = f.querySelector('.destino')
  if (estado.eligiendoDestino === e.id)
    dest.append(
      campoEnFila(
        e,
        '',
        'Nombre del proyecto',
        (v) => (v.trim() ? ponerDestino(e.id, v) : cancelar()),
        cancelar,
      ),
    )
  else dest.append(selectorDestino(e))

  const acciones = f.querySelector('.acciones')
  const boton = (texto, alTocar, titulo) => {
    const b = el(`<button class="boton sin-fondo chico"></button>`)
    b.textContent = texto
    if (titulo) b.setAttribute('aria-label', titulo)
    b.onclick = alTocar
    acciones.append(b)
  }
  boton('Abrir', () => abrir(e.id), `Abrir ${sitio}`)
  boton(
    e.nota ? 'Nota ✓' : 'Nota',
    () => {
      estado.editandoNota = e.id
      dibujarLista()
      document.querySelector(`[data-nota="${e.id}"] .campo`)?.focus()
    },
    `Nota de ${sitio}`,
  )
  boton('Quitar', () => quitar(e.id), `Quitar ${sitio}`)

  if (estado.editandoNota !== e.id) return [f]
  const n = el(`<div class="nota-enlace"></div>`)
  n.dataset.nota = e.id
  n.append(
    campoEnFila(
      e,
      e.nota,
      'Una nota: para qué sirve, qué mirar…',
      (v) => ponerNota(e.id, v),
      () => {
        estado.editandoNota = null
        dibujarLista()
      },
    ),
  )
  return [f, n]
}

function cancelar() {
  estado.eligiendoDestino = null
  dibujarLista()
}

function dibujarLista() {
  const lista = document.getElementById('lista')
  if (!lista) return
  // Mientras se escribe una nota o un proyecto, no se redibuja debajo del cursor: se hace al terminar.
  const activo = document.activeElement
  if (activo?.classList.contains('campo') && lista.contains(activo) && !estado.listaPendiente) {
    estado.listaPendiente = true
    activo.addEventListener(
      'blur',
      () =>
        setTimeout(() => {
          estado.listaPendiente = false
          dibujarLista()
        }),
      { once: true },
    )
    return
  }
  if (estado.listaPendiente) return
  lista.innerHTML = ''
  const vista = filtrar(estado.lista, estado.filtroEstado, estado.filtroDestino)
  if (estado.lista.length === 0) {
    lista.append(
      el(`<div class="recuadro vacio"><div class="cuerpo-recuadro"><strong>Todavía no hay enlaces.</strong>
        <span>Con esta pantalla abierta, copia enlaces en el navegador (Ctrl+C o «Copiar enlace»): se van anotando aquí, el más nuevo arriba.</span></div></div>`),
    )
    return
  }
  if (vista.length === 0) {
    lista.append(
      el(
        `<div class="recuadro vacio"><div class="cuerpo-recuadro"><span>Ninguno con este filtro.</span></div></div>`,
      ),
    )
    return
  }
  for (const e of vista) lista.append(...fila(e))
}

function dibujarPie() {
  const pie = document.getElementById('pie')
  pie.innerHTML = ''
  const agregar = el(`
    <form class="agregar-destino">
      <input class="campo chico" placeholder="Sumar un proyecto para clasificar" aria-label="Sumar un proyecto">
      <button class="boton secundario chico" type="submit">Sumar</button>
    </form>`)
  agregar.onsubmit = async (ev) => {
    ev.preventDefault()
    const v = agregar.querySelector('input').value.trim()
    if (!v || estado.destinos.includes(v)) return
    estado.destinos.push(v)
    await guardar()
    dibujarTodo()
  }
  pie.append(agregar)
  const d = estado.filtroDestino
  if (d !== '*' && d !== '' && !estado.lista.some((e) => e.destino === d)) {
    const q = el(`<button class="boton sin-fondo chico"></button>`)
    q.textContent = `Quitar «${d}» de los proyectos`
    q.onclick = () => quitarDestino(d)
    pie.append(q)
  }
  const vistos = estado.lista.filter((e) => e.visto).length
  if (vistos > 0) {
    const b = el(`<button class="boton peligroso chico"></button>`)
    b.textContent = vistos === 1 ? 'Borrar el visto' : `Borrar los ${vistos} vistos`
    b.onclick = () => borrarVistos()
    pie.append(b)
  }
}

function dibujarTodo() {
  if (!document.getElementById('lista')) dibujarEsqueleto()
  dibujarCabecera()
  dibujarFiltros()
  dibujarLista()
  dibujarPie()
}

// ───────── Al cargar ─────────

let textoResumenes = null

/** Lee `resumenes.json`; true si cambió desde la última vez. */
async function cargarResumenes() {
  let texto = ''
  try {
    texto = await $.leer(RESUMENES)
  } catch {
    // Sin resúmenes todavía.
  }
  if (texto === textoResumenes) return false
  textoResumenes = texto
  estado.resumenes = resumenesDe(texto)
  await ponerPropuestos()
  return true
}

/** Los proyectos que propone la IA en `resumenes.json`, en los enlaces que todavía no tienen uno (`aplicarDestinos`). */
async function ponerPropuestos() {
  if (!estado.cargada) return
  const { lista, cambiados } = aplicarDestinos(estado.lista, estado.resumenes)
  if (!cambiados) return
  estado.lista = lista
  for (const e of lista)
    if (e.destino && !estado.destinos.includes(e.destino)) estado.destinos.push(e.destino)
  await guardar()
  if (document.getElementById('lista')) dibujarTodo()
}

async function cargar() {
  await cargarResumenes()
  estado.lista = (await $.recuperar('enlaces')) ?? []
  estado.cargada = true
  estado.pausado = (await $.recuperar('pausado')) ?? false
  const destinos = await $.recuperar('destinos')
  if (Array.isArray(destinos)) estado.destinos = destinos
  else {
    // La primera vez, el proyecto donde vive el plugin ya está para elegir.
    let nombre = $.proyecto?.nombre ?? ''
    try {
      nombre = JSON.parse(await $.leer('.proyecto.json')).nombre || nombre
    } catch {
      // Sin ficha: el nombre de la carpeta.
    }
    estado.destinos = nombre ? [nombre] : []
  }
  await ponerPropuestos()
}

export default async function (iridium) {
  $ = iridium
  const link = document.createElement('link')
  link.rel = 'stylesheet'
  link.href = './estilo.css'
  document.head.append(link)
  await cargar()
  dibujarTodo()
  $.al('mostrar', async () => {
    await cargarResumenes()
    dibujarTodo()
  })
  clearInterval(reloj)
  reloj = setInterval(mirar, CADA_MS)
  // Para que «hace 5 min» y los resúmenes sigan al día.
  setInterval(async () => {
    await cargarResumenes()
    dibujarLista()
  }, 60_000)
}
