// Las piezas de una pregunta, de muestra (T-401): se tocan de verdad, con datos inventados que se dibujan acá mismo
// (una maqueta no carga modelos, videos ni sonidos). Los modelos son 3D de verdad (WebGL); los videos se dibujan sobre
// un lienzo con su reloj; los sonidos se arman con números. En la app los leen de los archivos del proyecto.
// Se escribe <figure class="cosa-pz" data-pieza="modelo|video|imagen" data-que="…" data-nombre="…" data-de="id"></figure>;
// data-de es la casilla o la opción de la tarjeta que el visor también marca. Nada de acá envía la respuesta (D-196).
{
  const color = (t) => getComputedStyle(document.body).getPropertyValue(t).trim()
  const crear = (html) => {
    const d = document.createElement('div')
    d.innerHTML = html.trim()
    ponerIconos(d)
    return d.firstElementChild
  }
  const tiempo = (s) => `0:${String(Math.floor(s)).padStart(2, '0')}`

  // ───── Los modelos: tres lámparas de mesa, cada una con otra pantalla ─────
  const PANTALLAS = {
    conica: [[0.13, 0.62], [0.16, 0.6], [0.42, 0.12], [0.4, 0.12], [0.13, 0.58]],
    redonda: Array.from({ length: 15 }, (_, i) => { const a = 0.35 + (i / 14) * 1.75; return [0.38 * Math.sin(a), 0.32 + 0.36 * Math.cos(a)] }),
    recta: [[0.02, 0.6], [0.3, 0.6], [0.31, 0.59], [0.31, 0.14], [0.29, 0.14], [0.29, 0.58]],
  }
  /** Un perfil girado alrededor del eje: la forma entera de una lámpara sale de cuatro. */
  function girado(perfil, tono, brilla = 0) {
    const r = [], n = 48
    const normal = (i) => { const a = perfil[i], b = perfil[i + 1]; if (!a || !b) return null; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] }
    // En una curva (poco ángulo entre dos tramos) la luz pasa suave de uno a otro; en un borde, no.
    const entre = (a, b) => { if (!b || a[0] * b[0] + a[1] * b[1] < 0.9) return a; const s = [a[0] + b[0], a[1] + b[1]], l = Math.hypot(...s); return [s[0] / l, s[1] / l] }
    for (let i = 0; i + 1 < perfil.length; i++) {
      const [r0, y0] = perfil[i], [r1, y1] = perfil[i + 1]
      const propia = normal(i), n0 = entre(propia, normal(i - 1)), n1 = entre(propia, normal(i + 1))
      for (let j = 0; j < n; j++) {
        const v = (rr, y, k, [nr, ny] = rr === r0 && y === y0 ? n0 : n1) => { const a = (k / n) * Math.PI * 2; r.push(rr * Math.cos(a), y, rr * Math.sin(a), nr * Math.cos(a), ny, nr * Math.sin(a), ...tono, brilla) }
        v(r0, y0, j); v(r1, y1, j); v(r1, y1, j + 1); v(r0, y0, j); v(r1, y1, j + 1); v(r0, y0, j + 1)
      }
    }
    return r
  }
  const lampara = (que) => new Float32Array([
    ...girado([[0, -0.6], [0.3, -0.6], [0.3, -0.56], [0.27, -0.53], [0.03, -0.52]], [0.5, 0.36, 0.24]),
    ...girado([[0.024, -0.53], [0.024, 0.34]], [0.62, 0.62, 0.64]),
    ...girado(PANTALLAS[que], que === 'conica' ? [0.78, 0.4, 0.28] : que === 'redonda' ? [0.36, 0.52, 0.6] : [0.82, 0.78, 0.68]),
    ...girado([[0, 0.24], [0.06, 0.27], [0.08, 0.33], [0.05, 0.4], [0, 0.42]], [1, 0.86, 0.55], 1),
  ])
  let gl = null, programa, lienzoGl
  const mallas = {}
  function prepararGl() {
    if (gl) return true
    lienzoGl = document.createElement('canvas')
    gl = lienzoGl.getContext('webgl', { antialias: true, preserveDrawingBuffer: true })
    if (!gl) return false
    const sombra = (tipo, texto) => { const s = gl.createShader(tipo); gl.shaderSource(s, texto); gl.compileShader(s); return s }
    programa = gl.createProgram()
    gl.attachShader(programa, sombra(gl.VERTEX_SHADER, 'attribute vec3 p,n,c;attribute float b;uniform mat4 m;varying vec3 vn,vc,vp;varying float vb;void main(){vn=n;vc=c;vb=b;vp=p;gl_Position=m*vec4(p,1.);}'))
    gl.attachShader(programa, sombra(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec3 vn,vc,vp;varying float vb;uniform vec3 ojo;void main(){vec3 n=normalize(vn);vec3 v=normalize(ojo-vp);if(dot(n,v)<0.)n=-n;float d=max(dot(n,normalize(vec3(.5,.8,.6))),0.);float r=pow(max(dot(reflect(-normalize(vec3(.5,.8,.6)),n),v),0.),24.);vec3 foco=vec3(0.,.33,0.)-vp;float cerca=max(dot(n,normalize(foco)),0.)/(1.+12.*dot(foco,foco));vec3 k=vc*(.26+.75*d)+r*.16+vec3(1.,.8,.5)*cerca*.5;gl_FragColor=vec4(pow(mix(k,vc,vb),vec3(.8)),1.);}'))
    gl.linkProgram(programa)
    return true
  }
  function malla(que) {
    if (!mallas[que]) {
      const datos = lampara(que), b = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, b)
      gl.bufferData(gl.ARRAY_BUFFER, datos, gl.STATIC_DRAW)
      mallas[que] = { b, n: datos.length / 10 }
    }
    return mallas[que]
  }
  const CAMARA = () => ({ gira: 0.6, sube: 0.28, cerca: 1 })
  /** Dibuja uno o varios modelos, uno al lado del otro, con la misma cámara, y los copia al lienzo que se ve. */
  function dibujarModelos(lienzo, cuales, cam) {
    if (!prepararGl()) return false
    const w = (lienzoGl.width = lienzo.width), h = (lienzoGl.height = lienzo.height), n = cuales.length
    const fondo = /^#(..)(..)(..)/.exec(color('--tarjeta'))?.slice(1).map((x) => parseInt(x, 16) / 255) ?? [0, 0, 0]
    gl.viewport(0, 0, w, h); gl.clearColor(...fondo, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.useProgram(programa)
    const ancho = w / n, aspecto = ancho / h
    const f = 1 / Math.tan(0.3), d = Math.max(2.35, 1.75 / aspecto) / cam.cerca
    const [cg, sg, cs, ss] = [Math.cos(cam.gira), Math.sin(cam.gira), Math.cos(cam.sube), Math.sin(cam.sube)]
    // Girar en y, inclinar en x, alejar y proyectar.
    const z = [sg * cs, ss, cg * cs], x = [cg, 0, -sg], y = [-sg * ss, cs, -cg * ss], a = -1.002, b = -0.2
    const m = new Float32Array(16)
    for (let i = 0; i < 3; i++) { m[i * 4] = (x[i] * f) / aspecto; m[i * 4 + 1] = y[i] * f; m[i * 4 + 2] = z[i] * a; m[i * 4 + 3] = -z[i] }
    m[14] = -d * a + b; m[15] = d
    gl.uniformMatrix4fv(gl.getUniformLocation(programa, 'm'), false, m)
    gl.uniform3f(gl.getUniformLocation(programa, 'ojo'), z[0] * d, z[1] * d, z[2] * d)
    cuales.forEach((que, i) => {
      const { b: buf, n: cuantos } = malla(que)
      gl.viewport(i * ancho, 0, ancho, h); gl.bindBuffer(gl.ARRAY_BUFFER, buf)
      for (const [nombre, tam, de] of [['p', 3, 0], ['n', 3, 12], ['c', 3, 24], ['b', 1, 36]]) { const l = gl.getAttribLocation(programa, nombre); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, tam, gl.FLOAT, false, 40, de) }
      gl.drawArrays(gl.TRIANGLES, 0, cuantos)
    })
    lienzo.getContext('2d').drawImage(lienzoGl, 0, 0)
    return true
  }

  // ───── Los videos y las imágenes: una app de muestra con su lista ─────
  const FILAS = ['Lámpara de mesa', 'Lápiz de grafito', 'Libreta rayada', 'Linterna chica', 'Llavero de cuero', 'Lupa plegable']
  const suave = (x) => 1 - (1 - Math.min(1, Math.max(0, x))) ** 3
  function app(c, w, h, filas, buscado) {
    const u = h / 200
    c.fillStyle = color('--fondo'); c.fillRect(0, 0, w, h)
    c.strokeStyle = color('--borde-control'); c.lineWidth = u
    c.strokeRect(16 * u, 12 * u, w - 32 * u, 26 * u)
    c.font = `${12 * u}px ${color('--ui')}`; c.textBaseline = 'middle'
    c.fillStyle = color('--texto'); c.fillText(buscado || '', 26 * u, 26 * u)
    if (!buscado) { c.fillStyle = color('--texto-3'); c.fillText('Buscar', 26 * u, 26 * u) }
    filas.forEach((f, i) => {
      const y = (58 + i * 24) * u
      c.fillStyle = color('--borde-fuerte'); c.fillRect(16 * u, y - 7 * u, 14 * u, 14 * u)
      c.fillStyle = color('--texto-2'); c.fillText(f, 40 * u, y)
    })
  }
  const DIBUJOS = {
    buscar: { dura: 0, ver: (c, w, h) => app(c, w, h, FILAS.slice(0, 1), 'lám') },
    borrar: { dura: 6, ver: (c, w, h, t) => {
      const texto = 'lám'.slice(0, t < 2 ? 3 : t < 2.6 ? 2 : t < 3.2 ? 1 : 0)
      app(c, w, h, texto.length === 3 ? FILAS.slice(0, 1) : texto.length === 2 ? FILAS.slice(0, 2) : FILAS, texto)
    } },
  }
  for (const [que, poner] of Object.entries({
    desliza: (c, w, p) => c.translate((1 - p) * w * 0.55, 0),
    funde: (c, _w, p) => { c.globalAlpha = p },
    crece: (c, w, p, h) => { c.translate(w, h / 2); c.scale(0.6 + 0.4 * p, 0.6 + 0.4 * p); c.translate(-w, -h / 2); c.globalAlpha = Math.min(1, p * 1.6) },
  }))
    DIBUJOS[que] = { dura: 3, foto: 0.68, ver: (c, w, h, t) => {
      app(c, w, h, FILAS, '')
      const p = t < 0.6 ? 0 : t < 2.2 ? suave((t - 0.6) / 0.5) : 1 - suave((t - 2.2) / 0.4)
      if (p <= 0) return
      c.save(); poner(c, w, p, h)
      c.fillStyle = color('--sel-fondo'); c.strokeStyle = color('--borde-control'); c.lineWidth = h / 200
      c.beginPath(); c.roundRect(w * 0.48, h * 0.06, w * 0.48, h * 0.88, h * 0.04); c.fill(); c.stroke()
      c.fillStyle = color('--texto'); c.font = `600 ${h * 0.07}px ${color('--ui')}`; c.fillText('Lámpara de mesa', w * 0.52, h * 0.17)
      c.fillStyle = color('--borde-fuerte'); c.fillRect(w * 0.52, h * 0.28, w * 0.4, h * 0.34)
      c.fillStyle = color('--texto-3'); for (let i = 0; i < 3; i++) c.fillRect(w * 0.52, h * (0.7 + i * 0.07), w * (0.4 - i * 0.07), h * 0.025)
      c.restore()
    } }

  // ───── Lo que comparten las cosas de un mismo grupo: el tiempo ─────
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches
  const relojes = new Map()
  /** El reloj de un grupo: uno solo, para que todo lo que se compara vaya por el mismo momento. */
  function relojDe(grupo, dura) {
    if (!relojes.has(grupo)) relojes.set(grupo, { t: 0, dura, corre: false, vel: 1, oyen: new Set() })
    return relojes.get(grupo)
  }
  const avisar = (r) => { for (const f of r.oyen) f() }
  function andar(r, si) {
    if (r.corre === si) return
    r.corre = si
    let antes = performance.now()
    const paso = (ahora) => {
      if (!r.corre) return
      r.t = (r.t + ((ahora - antes) / 1000) * r.vel) % r.dura
      antes = ahora
      avisar(r); requestAnimationFrame(paso)
    }
    if (si) requestAnimationFrame(paso)
    avisar(r)
  }
  /** Reproducir, el momento y la velocidad: el mismo en la tarjeta y en el visor. */
  function barraDeTiempo(r, que) {
    const b = crear(`<div class="tiempo-pz"><button type="button" class="boton solo-icono" aria-label="Reproducir ${que}"></button><input type="range" min="0" max="${r.dura}" step="0.05" aria-label="El momento"><span class="cuanto"></span><button type="button" class="boton sin-fondo chico" aria-label="Velocidad"></button></div>`)
    const [play, vel] = b.querySelectorAll('button'), barra = b.querySelector('input'), cuanto = b.querySelector('.cuanto')
    let puesto = null
    const pintar = () => {
      if (puesto !== r.corre) { puesto = r.corre; play.innerHTML = icono(r.corre ? 'pausa' : 'seguir'); play.setAttribute('aria-label', `${r.corre ? 'Pausar' : 'Reproducir'} ${que}`) }
      barra.value = r.t; cuanto.textContent = `${tiempo(r.t)} / ${tiempo(r.dura)}`; vel.textContent = r.vel === 1 ? 'Normal' : 'Lento, ¼'
    }
    play.addEventListener('click', () => andar(r, !r.corre))
    barra.addEventListener('input', () => { andar(r, false); r.t = Math.min(Number(barra.value), r.dura - 0.01); avisar(r) })
    vel.addEventListener('click', () => { r.vel = r.vel === 1 ? 0.25 : 1; avisar(r) })
    r.oyen.add(pintar); pintar()
    b.soltar = () => r.oyen.delete(pintar)
    return b
  }

  // ───── Las miniaturas ─────
  const PIXEL = Math.min(2, devicePixelRatio || 1)
  function medir(lienzo) {
    const r = lienzo.getBoundingClientRect()
    const w = Math.max(1, Math.round(r.width * PIXEL)), h = Math.max(1, Math.round(r.height * PIXEL))
    if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h }
  }
  const grupoDe = (f) => f.closest('[data-grupo]')?.dataset.grupo ?? f.dataset.nombre
  const leer = (f) => ({ f, tipo: f.dataset.pieza, que: f.dataset.que, nombre: f.dataset.nombre, de: f.dataset.de && document.getElementById(f.dataset.de), grupo: grupoDe(f) })
  function pintarCosa(c, lienzo, t) {
    medir(lienzo)
    if (c.tipo === 'modelo') return dibujarModelos(lienzo, [c.que], CAMARA())
    DIBUJOS[c.que].ver(lienzo.getContext('2d'), lienzo.width, lienzo.height, t)
  }
  for (const f of document.querySelectorAll('.cosa-pz[data-pieza]')) {
    const c = leer(f), d = DIBUJOS[c.que]
    const clase = { modelo: 'el modelo', video: 'el video', imagen: 'la imagen' }[c.tipo]
    const b = crear(`<button type="button" class="mini-pz" aria-label="Ver en grande ${clase} ${c.nombre}"><canvas></canvas></button>`)
    if (c.tipo === 'modelo') b.append(crear('<span class="que-pz">3D</span>'))
    if (c.tipo === 'video') b.append(crear(`<span class="que-pz">${tiempo(d.dura)}</span>`))
    f.prepend(b)
    if (!('sinNombre' in f.dataset)) f.append(crear(`<figcaption class="nombre-pz">${c.nombre}</figcaption>`))
    const lienzo = b.querySelector('canvas')
    // La miniatura de un video muestra un momento con algo; en marcha, el del grupo.
    const r = c.tipo === 'video' ? relojDe(c.grupo, d.dura) : null
    const pintar = () => pintarCosa(c, lienzo, r ? (r.corre || r.t > 0 ? r.t : (d.foto ?? d.dura / 2)) : 0)
    pintar(); r?.oyen.add(pintar)
    new ResizeObserver(pintar).observe(lienzo)
    b.addEventListener('click', () => {
      const juntas = [...(f.closest('[data-grupo]') ?? f.parentElement).querySelectorAll('.cosa-pz[data-pieza]')].filter((x) => x.dataset.pieza === c.tipo)
      const cel = f.closest('.celular')
      const abrir = cel ? abrirEnCelular : abrirVisor
      abrir(juntas.map(leer), juntas.indexOf(f), cel)?.focus()
    })
  }
  for (const lugar of document.querySelectorAll('[data-tiempo]')) {
    const primero = leer(lugar.closest('[data-grupo]').querySelector('.cosa-pz[data-pieza]'))
    lugar.replaceWith(barraDeTiempo(relojDe(primero.grupo, DIBUJOS[primero.que].dura), lugar.dataset.tiempo))
  }

  // ───── Lo que se marca: el mismo control en la tarjeta y en grande. Llena la respuesta; nunca la envía. ─────
  /** La casilla o la opción de una cosa, repetida en el visor. */
  function espejo(c, id) {
    if (!c.de) return crear(`<span class="nombre-pz">${c.nombre}</span>`)
    const radio = c.de.type === 'radio'
    const l = crear(`<label class="${radio ? 'opcion' : 'casilla'}"><input type="${c.de.type}" name="${id}"><span></span></label>`)
    const i = l.querySelector('input')
    l.querySelector('span').textContent = radio ? `Elegir ${c.nombre}` : c.de.closest('label').textContent.trim()
    i.checked = c.de.checked
    i.addEventListener('change', () => { c.de.checked = i.checked; c.de.dispatchEvent(new Event('change', { bubbles: true })) })
    return l
  }
  document.addEventListener('change', (e) => {
    const art = e.target.closest('.pregunta, .celular')
    if (art) for (const o of art.querySelectorAll('.opcion-pz')) o.classList.toggle('elegida', o.querySelector('.opcion input').checked)
  })

  /** Girar con el mouse o el dedo, y acercar con la rueda. */
  function seGira(lienzo, cam, pintar, { pasos = 0 } = {}) {
    let de = null
    lienzo.addEventListener('pointerdown', (e) => { de = { x: e.clientX, y: e.clientY, ...cam }; lienzo.setPointerCapture(e.pointerId) })
    lienzo.addEventListener('pointermove', (e) => {
      if (!de) return
      const gira = de.gira - (e.clientX - de.x) * 0.01
      // En el celular son fotos que sacó la PC: gira de a pasos y solo de costado.
      cam.gira = pasos ? Math.round((gira - 0.6) / ((Math.PI * 2) / pasos)) * ((Math.PI * 2) / pasos) + 0.6 : gira
      if (!pasos) cam.sube = Math.max(-1.4, Math.min(1.4, de.sube + (e.clientY - de.y) * 0.01))
      pintar()
    })
    for (const x of ['pointerup', 'pointercancel']) lienzo.addEventListener(x, () => { de = null })
  }

  // ───── El visor común (T-402), con un modelo o un video adentro ─────
  function abrirVisor(cosas, i) {
    const vuelve = document.activeElement, tipo = cosas[0].tipo, varias = cosas.length > 1
    const cam = CAMARA(), r = tipo === 'video' ? relojDe(cosas[0].grupo, DIBUJOS[cosas[0].que].dura) : null
    let juntas = false, zoom = 1, lleva = { x: 0, y: 0 }
    const velo = crear(`<div class="velo capa-cuadro"><div class="cuadro visor fija" role="dialog" aria-modal="true" tabindex="-1">
      <div class="lienzo-visor"><button type="button" class="pasar-visor" aria-label="Anterior"><i data-ic="izquierda"></i></button><div class="zoom pieza${tipo === 'modelo' ? ' gira' : ''}"><canvas></canvas></div><button type="button" class="pasar-visor" aria-label="Siguiente"><i data-ic="derecha"></i></button></div>
      <div class="elegir-visor"></div>
      <div class="pie"><span class="nota pie-visor"></span><label class="casilla ver-juntas"><input type="checkbox"><span>Todas juntas</span></label><span class="zoom-visor"><button type="button" class="boton solo-icono" aria-label="Alejar"><i data-ic="menos"></i></button><span class="nota cuanto-zoom"></span><button type="button" class="boton solo-icono" aria-label="Acercar"><i data-ic="mas"></i></button><button type="button" class="boton solo-icono maxi" aria-label="Maximizar"><i data-ic="maximizar"></i></button></span><button type="button" class="boton sin-fondo cerrar-visor">Cerrar</button></div>
    </div></div>`)
    document.body.append(velo)
    const caja = velo.firstElementChild, lienzo = velo.querySelector('canvas'), elegir = velo.querySelector('.elegir-visor')
    const [antes, despues] = velo.querySelectorAll('.pasar-visor'), check = velo.querySelector('.ver-juntas input')
    velo.querySelector('.ver-juntas').hidden = !varias
    if (!varias) for (const x of [antes, despues]) x.hidden = true
    const barra = r && barraDeTiempo(r, juntas ? 'todas' : 'el video')
    if (barra) elegir.before(barra)
    const pintar = () => {
      medir(lienzo)
      const ver = juntas ? cosas : [cosas[i]]
      if (tipo === 'modelo') { cam.cerca = zoom; dibujarModelos(lienzo, ver.map((c) => c.que), cam); return }
      const c = lienzo.getContext('2d'), W = lienzo.width, H = lienzo.height, an = W / ver.length
      c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = color('--elevado'); c.fillRect(0, 0, W, H)
      ver.forEach((x, k) => {
        const w = Math.min(an - (juntas ? 8 : 0), H * 1.6), h = w / 1.6
        c.save(); c.beginPath(); c.rect(k * an, 0, an, H); c.clip()
        c.translate(k * an + an / 2 + lleva.x, H / 2 + lleva.y); c.scale(zoom, zoom); c.translate(-w / 2, -h / 2)
        c.beginPath(); c.rect(0, 0, w, h); c.clip()
        DIBUJOS[x.que].ver(c, w, h, r ? r.t : 0); c.restore()
      })
    }
    const poner = () => {
      const c = cosas[i]
      caja.setAttribute('aria-label', juntas ? cosas.map((x) => x.nombre).join(', ') : varias ? `${c.nombre}, ${i + 1} de ${cosas.length}` : c.nombre)
      const como = tipo === 'modelo' ? 'arrastra para girar, la rueda acerca' : null
      velo.querySelector('.pie-visor').textContent = [juntas ? 'Con el mismo encuadre' : c.nombre, varias && !juntas && `${i + 1} de ${cosas.length}`, como].filter(Boolean).join(' · ')
      velo.querySelector('.cuanto-zoom').textContent = `${Math.round(zoom * 100)} %`
      antes.disabled = juntas || i === 0; despues.disabled = juntas || i === cosas.length - 1
      // Dos cosas de una misma casilla la muestran una sola vez.
      elegir.replaceChildren(...(juntas ? cosas.filter((x, k) => !x.de || cosas.findIndex((y) => y.de === x.de) === k) : [c]).map((x) => espejo(x, 'visor-elegir')))
      pintar()
    }
    const pasar = (n) => { if (juntas || !cosas[i + n]) return; i += n; poner() }
    const acercar = (k) => { zoom = Math.min(6, Math.max(tipo === 'modelo' ? 0.5 : 1, zoom * k)); if (zoom === 1) lleva = { x: 0, y: 0 }; velo.querySelector('.cuanto-zoom').textContent = `${Math.round(zoom * 100)} %`; pintar() }
    const cerrar = () => {
      document.removeEventListener('keydown', tecla, true); mira.disconnect()
      if (r) { r.oyen.delete(pintar); barra.soltar(); andar(r, false) }
      velo.remove()
      ;(i < cosas.length && cosas[i].f.querySelector('.mini-pz') || vuelve).focus()
    }
    const tecla = (e) => {
      const paso = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]
      const enBarra = e.target.type === 'range' || (e.target.type === 'radio' && paso)
      if (e.key === 'Escape') cerrar()
      else if (e.key === 'Tab') {
        const t = [...caja.querySelectorAll('button:not(:disabled), input')].filter((x) => x.offsetParent)
        const k = t.indexOf(document.activeElement)
        if (e.shiftKey ? k > 0 : k >= 0 && k < t.length - 1) return
        t[e.shiftKey ? t.length - 1 : 0].focus()
      } else if (paso && tipo === 'modelo' && (e.shiftKey || !paso[0])) { cam.gira += paso[0] * 0.15; cam.sube = Math.max(-1.4, Math.min(1.4, cam.sube + paso[1] * 0.15)); pintar() }
      else if (paso?.[0] && !enBarra) pasar(paso[0])
      else if (e.key === '+' || e.key === '-') acercar(e.key === '+' ? 1.25 : 0.8)
      else return
      e.preventDefault(); e.stopPropagation()
    }
    document.addEventListener('keydown', tecla, true)
    velo.addEventListener('click', (e) => { if (e.target === velo) cerrar() })
    velo.querySelector('.cerrar-visor').addEventListener('click', cerrar)
    antes.addEventListener('click', () => pasar(-1)); despues.addEventListener('click', () => pasar(1))
    check.addEventListener('change', () => { juntas = check.checked; poner() })
    const [menos, mas] = velo.querySelectorAll('.zoom-visor .solo-icono')
    menos.addEventListener('click', () => acercar(0.8)); mas.addEventListener('click', () => acercar(1.25))
    velo.querySelector('.maxi').addEventListener('click', (e) => {
      const si = caja.classList.toggle('maximizada')
      e.currentTarget.innerHTML = icono(si ? 'achicar' : 'maximizar'); e.currentTarget.setAttribute('aria-label', si ? 'Achicar' : 'Maximizar')
    })
    lienzo.addEventListener('wheel', (e) => { e.preventDefault(); acercar(e.deltaY < 0 ? 1.12 : 0.89) }, { passive: false })
    if (tipo === 'modelo') seGira(lienzo, cam, pintar)
    else {
      let de = null
      lienzo.addEventListener('pointerdown', (e) => { if (zoom > 1) { de = { x: e.clientX * PIXEL - lleva.x, y: e.clientY * PIXEL - lleva.y }; lienzo.setPointerCapture(e.pointerId) } })
      lienzo.addEventListener('pointermove', (e) => { if (de) { lleva = { x: e.clientX * PIXEL - de.x, y: e.clientY * PIXEL - de.y }; pintar() } })
      lienzo.addEventListener('pointerup', () => { de = null })
    }
    r?.oyen.add(pintar)
    const mira = new ResizeObserver(pintar); mira.observe(lienzo)
    poner(); caja.focus()
    // Se abrió un video para verlo: arranca solo, salvo con «menos movimiento».
    if (r && !quieto) { if (!r.corre) r.t = 0; andar(r, true) }
  }

  // ───── En el celular: la pantalla entera; el modelo son 24 fotos que sacó la PC ─────
  function abrirEnCelular(cosas, i, cel) {
    const vuelve = document.activeElement, cam = CAMARA(), tipo = cosas[0].tipo
    const r = tipo === 'video' ? relojDe(cosas[0].grupo, DIBUJOS[cosas[0].que].dura) : null
    const v = crear(`<div class="visor-cel" role="dialog" aria-modal="true" tabindex="-1"><div class="sistema" aria-hidden="true"></div><header class="cab-cel"><button type="button" class="boton solo-icono volver" aria-label="Volver a la pregunta"><i data-ic="izquierda"></i></button><span class="nombre-cel"></span></header><div class="lienzo-cel"><canvas></canvas></div><div class="pie-visor-cel"><div class="filtros filtros-cel"></div><div class="elegir-cel"></div><p class="ayuda-pz"></p></div></div>`)
    // Lo que queda tapado no se toca ni se alcanza con el teclado.
    const tapado = [...cel.children]
    for (const x of tapado) x.inert = true
    cel.append(v)
    const lienzo = v.querySelector('canvas'), filtros = v.querySelector('.filtros')
    v.querySelector('.ayuda-pz').textContent = tipo === 'modelo' ? 'Pasa el dedo de costado para girarlo' : tipo === 'imagen' ? 'Acerca con dos dedos' : ''
    const pintar = () => { medir(lienzo); if (tipo === 'modelo') dibujarModelos(lienzo, [cosas[i].que], cam); else { const c = lienzo.getContext('2d'), h = lienzo.width / 1.6; c.fillStyle = color('--fondo'); c.fillRect(0, 0, lienzo.width, lienzo.height); c.save(); c.translate(0, (lienzo.height - h) / 2); c.beginPath(); c.rect(0, 0, lienzo.width, h); c.clip(); DIBUJOS[cosas[i].que].ver(c, lienzo.width, h, r ? r.t : 0); c.restore() } }
    const poner = () => {
      v.querySelector('.nombre-cel').textContent = cosas[i].nombre
      filtros.replaceChildren(...(cosas.length > 1 ? cosas : []).map((c, k) => { const b = crear(`<button type="button" class="filtro${k === i ? ' elegido' : ''}">${c.nombre}</button>`); b.setAttribute('aria-pressed', String(k === i)); b.addEventListener('click', (e) => { e.stopPropagation(); i = k; poner(); filtros.children[k].focus() }); return b }))
      v.querySelector('.elegir-cel').replaceChildren(espejo(cosas[i], 'cel-elegir'))
      pintar()
    }
    const cerrar = () => { mira.disconnect(); if (r) { r.oyen.delete(pintar); barra.soltar(); andar(r, false) } v.remove(); for (const x of tapado) x.inert = false; (cosas[i].f.querySelector('.mini-pz') ?? vuelve).focus() }
    const barra = r && barraDeTiempo(r, 'el video')
    if (barra) { filtros.before(barra); r.oyen.add(pintar) }
    v.querySelector('.volver').addEventListener('click', cerrar)
    v.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrar(); else if (tipo === 'modelo' && /^Arrow(Left|Right)$/.test(e.key)) { cam.gira += (e.key === 'ArrowRight' ? 1 : -1) * (Math.PI / 12); pintar() } })
    if (tipo === 'modelo') seGira(lienzo, cam, pintar, { pasos: 24 })
    const mira = new ResizeObserver(pintar); mira.observe(lienzo)
    poner()
    if (r && !quieto) { if (!r.corre) r.t = 0; andar(r, true) }
    return v
  }

  // ───── Los sonidos ─────
  const HZ = 22050, SEG = 4
  const NOTAS = { campana: [[880, 0], [1318, 0.18]], madera: [[330, 0], [330, 0.16], [494, 0.32]], aire: [[523, 0]] }
  function onda(que, conMusica) {
    const d = new Float32Array(HZ * SEG)
    for (const [hz, de] of NOTAS[que])
      for (let i = Math.floor((0.5 + de) * HZ); i < d.length; i++) {
        const t = i / HZ - 0.5 - de
        d[i] += que === 'campana' ? 0.3 * Math.exp(-t * 3) * (Math.sin(6.2832 * hz * t) + 0.4 * Math.sin(6.2832 * hz * 2.76 * t) * Math.exp(-t * 5))
          : que === 'madera' ? 0.55 * Math.exp(-t * 22) * Math.sin(6.2832 * hz * t)
            : 0.3 * Math.min(1, t * 2.5) * Math.exp(-t * 1.6) * (Math.sin(6.2832 * hz * t) + 0.5 * Math.sin(6.2832 * hz * 1.5 * t))
      }
    if (conMusica) for (let i = 0; i < d.length; i++) { const t = i / HZ, k = [220, 262, 330, 262][Math.floor(t * 2) % 4], e = (t * 2) % 1; d[i] += 0.1 * Math.exp(-e * 2) * Math.sin(6.2832 * k * t) + 0.05 * Math.sin(6.2832 * 110 * t) }
    return d
  }
  let audio = null
  const suena = { b: null, fuente: null, desde: 0, grupo: null }
  const momento = () => (suena.b ? (audio.currentTime - suena.desde) % SEG : 0)
  const guardado = new Map()
  function callar() {
    if (!suena.b) return
    guardado.set(suena.grupo, momento())
    suena.fuente.onended = null; suena.fuente.stop()
    const b = suena.b
    suena.b = null
    b.classList.remove('suena'); b.setAttribute('aria-pressed', 'false'); b.querySelector('.ic').outerHTML = icono('seguir'); b.pintar()
  }
  function tocar(b) {
    audio ??= new AudioContext()
    audio.resume()
    const grupo = grupoDe(b)
    callar()
    const de = guardado.get(grupo) ?? 0, buf = audio.createBuffer(1, b.datos.length, HZ)
    buf.copyToChannel(b.datos, 0)
    const f = audio.createBufferSource()
    f.buffer = buf; f.loop = true; f.connect(audio.destination); f.start(0, de)
    Object.assign(suena, { b, fuente: f, desde: audio.currentTime - de, grupo })
    b.classList.add('suena'); b.setAttribute('aria-pressed', 'true'); b.querySelector('.ic').outerHTML = icono('pausa')
    const paso = () => { if (suena.b !== b) return; b.pintar(); requestAnimationFrame(paso) }
    paso()
  }
  for (const b of document.querySelectorAll('.onda-pz')) {
    b.type = 'button'
    b.datos = onda(b.dataset.que, 'musica' in b.dataset)
    const nombre = b.dataset.nombre
    b.innerHTML = `${icono('seguir')}<span class="nombre-onda">${nombre}</span><canvas aria-hidden="true"></canvas><span>${tiempo(SEG)}</span>`
    b.setAttribute('aria-label', `Escuchar ${b.dataset.dice ?? nombre}`); b.setAttribute('aria-pressed', 'false')
    const lienzo = b.querySelector('canvas')
    b.pintar = () => {
      medir(lienzo)
      const c = lienzo.getContext('2d'), w = lienzo.width, h = lienzo.height, n = Math.floor(w / (3 * PIXEL)), va = suena.b === b ? momento() / SEG : (guardado.get(grupoDe(b)) ?? 0) / SEG
      c.clearRect(0, 0, w, h)
      for (let i = 0; i < n; i++) {
        let max = 0
        for (let k = Math.floor((i / n) * b.datos.length); k < ((i + 1) / n) * b.datos.length; k += 7) max = Math.max(max, Math.abs(b.datos[k]))
        const alto = Math.max(PIXEL, max * 1.7 * h)
        c.fillStyle = color(i / n < va ? '--texto' : '--texto-apagado'); c.fillRect((i / n) * w, (h - alto) / 2, 2 * PIXEL, alto)
      }
    }
    b.pintar(); new ResizeObserver(b.pintar).observe(lienzo)
    b.addEventListener('click', () => (suena.b === b ? callar() : tocar(b)))
  }

  // El celular que ya se muestra con una abierta: data-abierta="<posición>".
  for (const cel of document.querySelectorAll('.celular[data-abierta]')) {
    const f = [...cel.querySelectorAll('.cosa-pz[data-pieza]')]
    abrirEnCelular(f.map(leer), Number(cel.dataset.abierta), cel)
  }
  // Una maqueta no envía nada: lo dice, para que se vea que marcar no manda la respuesta.
  document.addEventListener('click', (e) => { const b = e.target.closest('.enviar-q'); if (b) b.textContent = 'Enviado (de muestra)' })
}
