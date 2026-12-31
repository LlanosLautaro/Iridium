// La pieza de la prueba: dibuja uno o varios modelos en una sola página, un recuadro por modelo y la misma cámara.
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

const q = new URLSearchParams(location.search)
const cuantos = Number(q.get('n') || 1)
const marca = {}
const t = (k) => { marca[k] = Math.round(performance.now()) }
async function correr() {
  t('codigo')
  const lienzo = document.querySelector('canvas')
  const r = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, preserveDrawingBuffer: true })
  r.setSize(innerWidth, innerHeight, false)
  const camara = new THREE.PerspectiveCamera(35, 1, 0.01, 1000)
  const escenas = []
  const cargador = new GLTFLoader()
  let triangulos = 0
  await Promise.all(Array.from({ length: cuantos }, async (_, i) => {
    const datos = await (await fetch(`./datos/${i}`)).arrayBuffer()
    if (i === 0) t('leido')
    const g = await cargador.parseAsync(datos, '')
    const e = new THREE.Scene()
    e.background = new THREE.Color(0x0a0a0b)
    e.add(new THREE.HemisphereLight(0xffffff, 0x444444, 2.5))
    const sol = new THREE.DirectionalLight(0xffffff, 2.5); sol.position.set(2, 3, 4); e.add(sol)
    const caja = new THREE.Box3().setFromObject(g.scene)
    const c = caja.getCenter(new THREE.Vector3()), s = caja.getSize(new THREE.Vector3()).length() || 1
    g.scene.position.sub(c); const grupo = new THREE.Group(); grupo.add(g.scene); grupo.scale.setScalar(1 / s); e.add(grupo)
    escenas[i] = e
  }))
  t('armado')
  const px = new Uint8Array(4), gl = r.getContext()
  const dibujar = (a) => {
    camara.position.set(Math.sin(a) * 1.8, 0.6, Math.cos(a) * 1.8); camara.lookAt(0, 0, 0)
    const w = innerWidth / cuantos
    camara.aspect = w / innerHeight; camara.updateProjectionMatrix()
    r.setScissorTest(true); triangulos = 0
    escenas.forEach((e, i) => { r.setViewport(i * w, 0, w, innerHeight); r.setScissor(i * w, 0, w, innerHeight); r.render(e, camara); triangulos += r.info.render.triangles })
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px) // espera a la placa: el tiempo es el de verdad
  }
  dibujar(0.6)
  t('visto')
  // Girar: 60 cuadros seguidos, esperando a la placa en cada uno.
  const cuadros = []
  for (let i = 0; i < 60; i++) { const a = performance.now(); dibujar(0.6 + i / 10); cuadros.push(performance.now() - a) }
  cuadros.sort((a, b) => a - b)
  dibujar(0.6)
  window.soltar = () => {
    for (const e of escenas) e.traverse((o) => { o.geometry?.dispose(); for (const m of [o.material].flat()) if (m) { for (const v of Object.values(m)) if (v?.isTexture) { v.dispose(); v.source?.data?.close?.() } m.dispose() } })
    r.dispose(); r.forceContextLoss()
  }
  let miniatura = null
  if (q.get('mini')) { const a = performance.now(); const png = lienzo.toDataURL('image/webp', 0.85); miniatura = { ms: Math.round(performance.now() - a), kb: Math.round((png.length * 0.75) / 1024), png } }
  window.avisar({ marca, triangulos, texturas: r.info.memory.textures, cuadro: { medio: +cuadros[30].toFixed(1), peor: +cuadros[59].toFixed(1) }, miniatura })
}
correr().catch((e) => window.avisar({ error: String(e) }))
