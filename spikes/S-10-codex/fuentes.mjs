// S-10 (Biblioteca, T-176): qué archivos de instrucciones carga Codex en una conversación, sin mandar mensajes.
// Uso: node fuentes.mjs <carpeta-de-prueba>. Abre conversaciones efímeras (no quedan guardadas) y no gasta uso.
import { spawn } from 'node:child_process'
import { createInterface } from 'node:readline'
const exe = 'node_modules/@openai/codex-win32-x64/vendor/x86_64-pc-windows-msvc/bin/codex.exe'
const carpeta = process.argv[2]
const p = spawn(exe, ['app-server'], { stdio: ['pipe', 'pipe', 'inherit'] })
let id = 0; const esperando = new Map()
createInterface({ input: p.stdout }).on('line', (l) => {
  const m = JSON.parse(l)
  if (m.id !== undefined && esperando.has(m.id)) { esperando.get(m.id)(m); esperando.delete(m.id) }
})
const pedir = (method, params) => new Promise((r) => { const i = ++id; esperando.set(i, r); p.stdin.write(JSON.stringify({ id: i, method, params }) + '\n') })
await pedir('initialize', { clientInfo: { name: 'iridium-spike', title: 'S-10', version: '0' }, capabilities: null })
p.stdin.write(JSON.stringify({ method: 'initialized' }) + '\n')
const base = { cwd: carpeta, approvalPolicy: 'never', sandbox: 'danger-full-access', ephemeral: true }
for (const [nombre, extra] of [
  ['sin config', {}],
  ['con project_doc_fallback_filenames=[CLAUDE.md]', { config: { project_doc_fallback_filenames: ['CLAUDE.md'] } }],
]) {
  const r = await pedir('thread/start', { ...base, ...extra })
  console.log(nombre, '→', JSON.stringify(r.result?.instructionSources ?? r.error))
}
p.kill()
