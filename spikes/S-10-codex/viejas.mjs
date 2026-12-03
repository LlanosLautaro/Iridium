// OA-I4: qué dice Codex de una conversación que ya no tiene y de un modelo que no existe, sin mandar mensajes.
import { spawn } from 'node:child_process'
import { createInterface } from 'node:readline'
const exe = 'node_modules/@openai/codex-win32-x64/vendor/x86_64-pc-windows-msvc/bin/codex.exe'
const p = spawn(exe, ['app-server'], { stdio: ['pipe', 'pipe', 'ignore'] })
let id = 0; const esperando = new Map()
createInterface({ input: p.stdout }).on('line', (l) => {
  const m = JSON.parse(l)
  if (m.id !== undefined && esperando.has(m.id)) { esperando.get(m.id)(m); esperando.delete(m.id) }
})
const pedir = (method, params) => new Promise((r) => { const i = ++id; esperando.set(i, r); p.stdin.write(JSON.stringify({ id: i, method, params }) + '\n') })
await pedir('initialize', { clientInfo: { name: 'iridium-spike', title: 'S-10', version: '0' }, capabilities: null })
p.stdin.write(JSON.stringify({ method: 'initialized' }) + '\n')
const falso = '0199aaaa-bbbb-7ccc-8ddd-eeeeeeeeeeee'
console.log('resume inexistente →', JSON.stringify(await pedir('thread/resume', { threadId: falso, cwd: process.cwd(), approvalPolicy: 'never', sandbox: 'read-only' })))
console.log('read inexistente →', JSON.stringify(await pedir('thread/read', { threadId: falso, includeTurns: true })))
console.log('resume id raro →', JSON.stringify(await pedir('thread/resume', { threadId: 'no-es-un-id', cwd: process.cwd() })))
const t = await pedir('thread/start', { cwd: process.cwd(), ephemeral: true, approvalPolicy: 'never', sandbox: 'read-only', model: 'gpt-que-no-existe' })
console.log('start con modelo inexistente →', JSON.stringify(t).slice(0, 400))
p.kill()
