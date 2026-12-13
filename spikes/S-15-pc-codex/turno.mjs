// T-264: un turno real chico: con la ruta corregida, ¿Codex usa la PC (sky) sin la app de Codex abierta?
// Uso: node turno.mjs <codex.exe> <config.json> <servidor>   (servidor: node_repl o cua_repl). Gasta un turno chico.
import { spawn } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { createInterface } from 'node:readline'
const [exe, archivo, servidor = 'cua_repl'] = process.argv.slice(2)
const config = JSON.parse(readFileSync(archivo, 'utf8'))
const p = spawn(exe, ['app-server'], { stdio: ['pipe', 'pipe', 'ignore'] })
let id = 0; const esperando = new Map(); let fin; const t0 = Date.now()
const termino = new Promise((r) => (fin = r))
const ms = () => `${((Date.now() - t0) / 1000).toFixed(1)}s`
createInterface({ input: p.stdout }).on('line', (l) => {
  const m = JSON.parse(l)
  if (m.id !== undefined && esperando.has(m.id)) { esperando.get(m.id)(m); esperando.delete(m.id); return }
  if (m.method === 'item/completed') { const it = m.params.item; if (it.type !== 'reasoning') console.log(ms(), it.type, JSON.stringify(it).slice(0, 900)) }
  if (m.method === 'turn/completed') { console.log(ms(), 'turno', JSON.stringify(m.params.turn).slice(0, 300)); fin() }
  if (m.method === 'error') console.log(ms(), 'error', JSON.stringify(m.params).slice(0, 300))
})
const pedir = (method, params) => new Promise((r) => { const i = ++id; esperando.set(i, r); p.stdin.write(JSON.stringify({ id: i, method, params }) + '\n') })
await pedir('initialize', { clientInfo: { name: 'iridium-spike', title: 'S-15', version: '0' }, capabilities: null })
p.stdin.write(JSON.stringify({ method: 'initialized' }) + '\n')
const th = await pedir('thread/start', { cwd: process.cwd(), ephemeral: true, approvalPolicy: 'never', sandbox: 'danger-full-access', config })
const tid = th.result.thread.id
const texto = servidor === 'cua_repl'
  ? 'Usá la herramienta js de cua_repl con exactamente `await cua.getState();` y respondé en una línea cuántas apps ves y si anduvo (si falló, el error tal cual). No hagas nada más.'
  : 'Usá la herramienta js de node_repl para importar sky (`const sky = await import("@oai/sky")`) y listar las ventanas abiertas o sacar una captura, lo que su documentación permita con una sola llamada; respondé en una línea si anduvo (si falló, el error tal cual). No hagas nada más.'
await pedir('turn/start', { threadId: tid, model: 'gpt-5.6-luna', effort: 'low', input: [{ type: 'text', text: texto, text_elements: [] }] })
await termino
p.kill(); process.exit()
