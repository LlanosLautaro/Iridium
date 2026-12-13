// T-234: ¿Codex acepta un hook PreToolUse puesto por conversación (config de thread/start)? ¿Corre sin confianza? Sin gastar.
import { spawn } from 'node:child_process'
import { createInterface } from 'node:readline'
const exe = process.argv[2]
const p = spawn(exe, ['app-server'], { stdio: ['pipe', 'pipe', 'ignore'] })
let id = 0; const esperando = new Map()
createInterface({ input: p.stdout }).on('line', (l) => {
  const m = JSON.parse(l)
  if (m.id !== undefined && esperando.has(m.id)) { esperando.get(m.id)(m); esperando.delete(m.id) }
  else if (m.method && !m.method.startsWith('codex/event')) console.log('  ·', m.method)
})
const pedir = (method, params) => new Promise((r) => { const i = ++id; esperando.set(i, r); p.stdin.write(JSON.stringify({ id: i, method, params }) + '\n') })
await pedir('initialize', { clientInfo: { name: 'iridium-spike', title: 'S-14', version: '0' }, capabilities: { experimentalApi: true } })
p.stdin.write(JSON.stringify({ method: 'initialized' }) + '\n')
const config = { hooks: { PreToolUse: [{ matcher: 'mcp__computer.*', hooks: [{ type: 'command', command: 'node turno.mjs', timeout: 1200 }] }], state: { [String.raw`C:\<session-flags>\config.toml:pre_tool_use:0:0`]: { trusted_hash: 'sha256:a3de4319b18bdd9b69efcfafa159442fcd5cf2baf52f3fce29fd75332ddfcf3b' } } } }
const t = await pedir('thread/start', { cwd: process.cwd(), ephemeral: true, approvalPolicy: 'never', sandbox: 'read-only', config })
if (t.error) { console.log('error', JSON.stringify(t.error)); p.kill(); process.exit() }
const tid = t.result.thread.id
await new Promise((r) => setTimeout(r, 4000))
const h = await pedir('hooks/list', { threadId: tid })
console.log(JSON.stringify(h.result ?? h.error, null, 1))
const mcp = await pedir('mcpServerStatus/list', { detail: 'toolsAndAuthOnly', threadId: tid })
for (const s of mcp.result?.data ?? []) console.log(s.name, s.runtimeStatus, s.pluginId ?? '', Object.keys(s.tools ?? {}).length)
p.kill()
