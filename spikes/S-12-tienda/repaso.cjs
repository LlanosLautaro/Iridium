// S-12 (frente Tienda): ¿se puede repasar un instalador de Electron (NSIS de electron-builder) por dentro, sin instalarlo?
// Descartable. Uso:
//   node spikes/S-12-tienda/repaso.cjs <instalador.exe> --proyectos <carpeta de proyectos> [--propio <carpeta del proyecto>] [--todo]
// Abre el instalador con el 7-Zip que trae electron-builder, saca resources/app.asar (y con --todo, todo), lo lee con
// @electron/asar y busca lo privado. Por pantalla y en salida.json sale solo el tipo, el archivo y cuántas veces, nunca el
// texto encontrado (D-082): el repo no nombra los otros proyectos ni la carpeta de proyectos.
const { execFileSync } = require('node:child_process')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const asar = require('@electron/asar')

const args = process.argv.slice(2)
const instalador = args[0]
const valor = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined }
const carpetaProyectos = valor('--proyectos')
const propio = valor('--propio')
const todo = args.includes('--todo')
if (!instalador || !carpetaProyectos) { console.error('Falta el instalador o --proyectos'); process.exit(2) }

const z = path.join(os.homedir(), 'AppData/Local/electron-builder/Cache/7zip@1.0.0/7zip-win-x64-a34pt/bin/7za.exe')
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const variantes = (ruta) => {
  const a = path.resolve(ruta)
  return [a, a.replace(/\\/g, '/'), a.replace(/\\/g, '\\\\')]
}

// Lo que se busca: [tipo, expresión, si frena]
const usuario = os.userInfo().username
let correo = ''
try { correo = execFileSync('git', ['config', 'user.email'], { encoding: 'utf8' }).trim() } catch {}
const nombres = fs.readdirSync(carpetaProyectos, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith('.'))
  .map((d) => d.name)
  .filter((n) => n.length >= 4 && (!propio || path.resolve(carpetaProyectos, n) !== path.resolve(propio)))
const reglas = [
  ['carpeta de proyectos', new RegExp(variantes(carpetaProyectos).map(esc).join('|'), 'i'), true],
  ['carpeta del usuario', new RegExp(`[A-Za-z]:(\\\\\\\\|\\\\|/)Users(\\\\\\\\|\\\\|/)${esc(usuario)}\\b`, 'i'), true],
  ['otra carpeta de usuario', /[A-Za-z]:(\\\\|\\|\/)Users(\\\\|\\|\/)(?!Public\b|Default\b|runneradmin\b|<|%|\$|\{|\*|USERNAME\b|username\b|name\b|user\b)[A-Za-z0-9._-]{2,}/, false],
  ...(correo ? [['tu correo', new RegExp(esc(correo), 'i'), true]] : []),
  ['otro proyecto', nombres.length ? new RegExp(`\\b(${nombres.map(esc).join('|')})\\b`, 'i') : null, true],
  ['clave de GitHub', /\b(ghp_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{60,})\b/, true],
  ['clave de Anthropic u OpenAI', /\bsk-(ant-)?[A-Za-z0-9_-]{32,}\b/, true],
  ['clave de AWS', /\bAKIA[0-9A-Z]{16}\b/, true],
  ['clave privada', /-----BEGIN (RSA |EC |OPENSSH |)PRIVATE KEY-----/, true],
].filter((r) => r[1])
const archivosSensibles = /(^|[\\/])(\.env(\..+)?|credentials\.json|id_rsa|id_ed25519|.+\.pem|.+\.pfx|.+\.p12)$/i

const hallazgos = []
const anotar = (tipo, archivo, veces, frena) => hallazgos.push({ tipo, archivo, veces, frena })
const repasarTexto = (archivo, texto) => {
  for (const [tipo, re, frena] of reglas) {
    const g = new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g')
    const m = texto.match(g)
    if (m) anotar(tipo, archivo, m.length, frena)
  }
}

const reloj = {}
const medir = (nombre, f) => { const t = Date.now(); const r = f(); reloj[nombre] = Date.now() - t; return r }

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 's12-'))
try {
  const lista = medir('listar el instalador', () => execFileSync(z, ['l', '-slt', instalador], { encoding: 'utf8', maxBuffer: 64 << 20 }))
  const entradas = [...lista.matchAll(/^Path = (.+)$/gm)].map((m) => m[1].trim()).slice(1)
  for (const e of entradas) if (archivosSensibles.test(e)) anotar('archivo sensible', e, 1, true)

  medir(todo ? 'sacar todo' : 'sacar app.asar', () => execFileSync(z, ['x', instalador, `-o${tmp}`, '-y', ...(todo ? [] : ['resources/app.asar'])], { stdio: 'ignore' }))
  const asarRuta = path.join(tmp, 'resources', 'app.asar')

  let archivosAsar = 0, bytesAsar = 0
  medir('repasar app.asar', () => {
    for (const f of asar.listPackage(asarRuta, { isPack: false })) {
      const rel = f.replace(/^[\\/]/, '')
      let st
      try { st = asar.statFile(asarRuta, rel, false) } catch { continue }
      if (!st || 'files' in st || 'link' in st) continue
      if (archivosSensibles.test(rel)) anotar('archivo sensible', 'app.asar/' + rel, 1, true)
      if (st.unpacked) continue
      const buf = asar.extractFile(asarRuta, rel)
      archivosAsar++; bytesAsar += buf.length
      repasarTexto('app.asar/' + rel, buf.toString('latin1'))
    }
  })

  let archivosFuera = 0, bytesFuera = 0
  if (todo) medir('repasar lo demás', () => {
    const recorrer = (dir) => {
      for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, d.name)
        if (d.isDirectory()) recorrer(p)
        else if (p !== asarRuta) {
          const buf = fs.readFileSync(p)
          archivosFuera++; bytesFuera += buf.length
          repasarTexto(path.relative(tmp, p), buf.toString('latin1'))
        }
      }
    }
    recorrer(tmp)
  })

  const resumen = {
    fecha: new Date().toISOString().slice(0, 10),
    instaladorMB: Math.round(fs.statSync(instalador).size / 1e6),
    entradasDelInstalador: entradas.length,
    appAsar: { archivos: archivosAsar, MB: Math.round(bytesAsar / 1e6) },
    ...(todo ? { loDemas: { archivos: archivosFuera, MB: Math.round(bytesFuera / 1e6) } } : {}),
    ms: reloj,
    reglas: reglas.map((r) => r[0]),
    nombresDeOtrosProyectos: nombres.length,
    hallazgos: hallazgos.sort((a, b) => Number(b.frena) - Number(a.frena) || b.veces - a.veces),
  }
  const salida = path.join(__dirname, todo ? 'salida-todo.json' : 'salida.json')
  fs.writeFileSync(salida, JSON.stringify(resumen, null, 2))
  console.log(JSON.stringify({ ...resumen, hallazgos: resumen.hallazgos.slice(0, 40) }, null, 2))
} finally {
  fs.rmSync(tmp, { recursive: true, force: true })
}
