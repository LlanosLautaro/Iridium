// OA-I3: apagar la PC y un conector solo en una conversación (config de thread/start), sin mandar mensajes.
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
const ver = async (config) => {
  const t = await pedir('thread/start', { cwd: process.cwd(), ephemeral: true, approvalPolicy: 'never', sandbox: 'read-only', config })
  if (t.error) return console.log('error', JSON.stringify(t.error))
  const tid = t.result.thread.id
  await new Promise((r) => setTimeout(r, 4000))
  const mcp = await pedir('mcpServerStatus/list', { detail: 'toolsAndAuthOnly', threadId: tid })
  console.log(JSON.stringify(config), '→', JSON.stringify((mcp.result?.data ?? []).map((s) => s.name + ':' + s.runtimeStatus)), mcp.error ? JSON.stringify(mcp.error) : '')
}
await ver(null)
await ver({ 'plugins."computer-use@openai-bundled".enabled': false, 'plugins."unified-computer-use@openai-bundled".enabled': false, 'mcp_servers.codebase-memory.enabled': false })
await ver({ plugins: { 'computer-use@openai-bundled': { enabled: false }, 'unified-computer-use@openai-bundled': { enabled: false } }, mcp_servers: { 'codebase-memory': { enabled: false } } })
p.kill()
