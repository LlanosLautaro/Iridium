// T-234: un turno real chico. El hook PreToolUse puesto solo en la conversación, con su huella aprendida en un hilo
// efímero (sin gastar), ¿corre, frena la herramienta y puede negarla? Uso: node turno.mjs <codex.exe> [negar]
import { spawn } from 'node:child_process'
import { createInterface } from 'node:readline'
import { fileURLToPath } from 'node:url'
const exe = process.argv[2]
const modo = process.argv[3] ?? 'dejar'
const hook = fileURLToPath(new URL('./hook.mjs', import.meta.url))
const p = spawn(exe, ['app-server'], { stdio: ['pipe', 'pipe', 'inherit'] })
let id = 0; const esperando = new Map(); let fin; const t0 = Date.now()
const termino = new Promise((r) => (fin = r))
const ms = () => `${((Date.now() - t0) / 1000).toFixed(1)}s`
createInterface({ input: p.stdout }).on('line', (l) => {
  const m = JSON.parse(l)
  if (m.id !== undefined && esperando.has(m.id)) { esperando.get(m.id)(m); esperando.delete(m.id); return }
  if (m.id !== undefined && m.method) { console.log(ms(), 'PEDIDO', m.method); return }
  if (m.method?.startsWith('hook/') || m.method?.includes('ook')) console.log(ms(), m.method, JSON.stringify(m.params).slice(0, 400))
  if (m.method === 'item/started' || m.method === 'item/completed') {
    const it = m.params.item
    if (it.type !== 'reasoning') console.log(ms(), m.method, it.type, JSON.stringify(it).slice(0, 300))
  }
  if (m.method === 'turn/completed') { console.log(ms(), 'turno', JSON.stringify(m.params.turn).slice(0, 200)); fin() }
  if (m.method === 'error') console.log(ms(), 'error', JSON.stringify(m.params).slice(0, 300))
})
const pedir = (method, params) => new Promise((r) => { const i = ++id; esperando.set(i, r); p.stdin.write(JSON.stringify({ id: i, method, params }) + '\n') })
await pedir('initialize', { clientInfo: { name: 'iridium-spike', title: 'S-14', version: '0' }, capabilities: null })
p.stdin.write(JSON.stringify({ method: 'initialized' }) + '\n')
const comando = `node "${hook}" ${modo}`
const hooks = { PreToolUse: [{ matcher: process.argv[4] ?? null, hooks: [{ type: 'command', command: comando, timeout: 120 }] }] }
const efimero = await pedir('thread/start', { cwd: process.cwd(), ephemeral: true, approvalPolicy: 'never', sandbox: 'read-only', config: { hooks } })
const lista = await pedir('hooks/list', { threadId: efimero.result.thread.id })
const h = lista.result.data[0].hooks.find((x) => x.source === 'sessionFlags')
console.log(ms(), 'huella', h.key, h.currentHash, h.trustStatus)
const config = { hooks: { ...hooks, state: { [h.key]: { trusted_hash: h.currentHash } } } }
const th = await pedir('thread/start', { cwd: process.cwd(), ephemeral: true, approvalPolicy: 'never', sandbox: 'danger-full-access', config })
const tid = th.result.thread.id
const l2 = await pedir('hooks/list', { threadId: tid })
console.log(ms(), 'confianza', l2.result.data[0].hooks.find((x) => x.source === 'sessionFlags')?.trustStatus)
await pedir('turn/start', { threadId: tid, model: 'gpt-5.6-luna', effort: 'low', input: [{ type: 'text', text: 'Usá la herramienta list_projects del conector codebase-memory y respondé en una línea qué devolvió (si no te dejó, por qué).' }] })
await termino
p.kill()
