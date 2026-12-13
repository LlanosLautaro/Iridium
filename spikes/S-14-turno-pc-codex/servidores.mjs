// T-234: qué servidores (y herramientas) traen los complementos de la PC de Codex. Sin gastar.
import { spawn } from 'node:child_process'
import { createInterface } from 'node:readline'
const p = spawn(process.argv[2], ['app-server'], { stdio: ['pipe', 'pipe', 'ignore'] })
let id = 0; const esperando = new Map()
createInterface({ input: p.stdout }).on('line', (l) => { const m = JSON.parse(l); if (m.id !== undefined && esperando.has(m.id)) { esperando.get(m.id)(m); esperando.delete(m.id) } })
const pedir = (method, params) => new Promise((r) => { const i = ++id; esperando.set(i, r); p.stdin.write(JSON.stringify({ id: i, method, params }) + '\n') })
await pedir('initialize', { clientInfo: { name: 'iridium-spike', title: 'S-14', version: '0' }, capabilities: null })
p.stdin.write(JSON.stringify({ method: 'initialized' }) + '\n')
const t = await pedir('thread/start', { cwd: process.cwd(), ephemeral: true, approvalPolicy: 'never', sandbox: 'read-only' })
await new Promise((r) => setTimeout(r, 8000))
const mcp = await pedir('mcpServerStatus/list', { detail: 'full', threadId: t.result.thread.id })
for (const s of mcp.result?.data ?? []) if (/repl/.test(s.name)) console.log(JSON.stringify({ ...s, tools: Object.keys(s.tools ?? {}) }).slice(0, 1500))


p.kill()
