// S-10: un turno real chico, con la instrucción de Iridium, sin preguntas, en bypass; mide eventos, uso y contexto.
import { spawn } from 'node:child_process'
import { createInterface } from 'node:readline'
import { resolve } from 'node:path'
const exe = 'node_modules/@openai/codex-win32-x64/vendor/x86_64-pc-windows-msvc/bin/codex.exe'
const cwd = resolve('sandbox-turno')
const p = spawn(exe, ['app-server'], { stdio: ['pipe', 'pipe', 'inherit'] })
let id = 0; const esperando = new Map(); const vistos = {}; let fin
const termino = new Promise((r) => (fin = r))
createInterface({ input: p.stdout }).on('line', (l) => {
  const m = JSON.parse(l)
  if (m.id !== undefined && esperando.has(m.id)) { esperando.get(m.id)(m); esperando.delete(m.id); return }
  if (m.id !== undefined && m.method) { console.log('PEDIDO DEL SERVIDOR', m.method); return }
  vistos[m.method] = (vistos[m.method] ?? 0) + 1
  if (m.method === 'item/completed') console.log('item', m.params.item.type, JSON.stringify(m.params.item).slice(0, 160))
  if (m.method === 'thread/tokenUsage/updated') console.log('tokens', JSON.stringify(m.params).slice(0, 300))
  if (m.method === 'account/rateLimits/updated') console.log('uso', JSON.stringify(m.params).slice(0, 200))
  if (m.method === 'turn/completed') { console.log('turno', JSON.stringify(m.params.turn).slice(0, 200)); fin() }
  if (m.method === 'error') console.log('error', JSON.stringify(m.params).slice(0, 300))
})
const pedir = (method, params) => new Promise((r) => { const i = ++id; esperando.set(i, r); p.stdin.write(JSON.stringify({ id: i, method, params }) + '\n') })
await pedir('initialize', { clientInfo: { name: 'iridium-spike', title: 'S-10', version: '0' }, capabilities: null })
p.stdin.write(JSON.stringify({ method: 'initialized' }) + '\n')
const t0 = Date.now()
const th = await pedir('thread/start', { cwd, approvalPolicy: 'never', sandbox: 'danger-full-access', developerInstructions: 'Trabajás desde Iridium. Nadie mira esta sesión en vivo: no preguntes, dejá lo que necesites en un archivo PREGUNTA.txt.', ephemeral: false })
console.log('thread', th.error ?? th.result.thread.id)
const tid = th.result.thread.id
const r = await pedir('turn/start', { threadId: tid, model: 'gpt-5.6-luna', effort: 'low', input: [{ type: 'text', text: 'Creá el archivo hola.txt con el texto OK, corré `type hola.txt` y respondé solo «listo».' }] })
console.log('turn/start', JSON.stringify(r.error ?? r.result).slice(0, 150))
await termino
console.log('ms', Date.now() - t0, 'eventos', JSON.stringify(vistos))
const leido = await pedir('thread/read', { threadId: tid, includeTurns: true })
console.log('thread/read', JSON.stringify(leido.error ?? leido.result).slice(0, 300))
p.kill()
