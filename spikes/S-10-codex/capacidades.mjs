// OA-I3: los conectores y los complementos de Codex, sin mandar mensajes al modelo.
import { spawn } from 'node:child_process'
import { createInterface } from 'node:readline'
const exe = 'node_modules/@openai/codex-win32-x64/vendor/x86_64-pc-windows-msvc/bin/codex.exe'
const p = spawn(exe, ['app-server'], { stdio: ['pipe', 'pipe', 'inherit'] })
let id = 0; const esperando = new Map()
createInterface({ input: p.stdout }).on('line', (l) => {
  const m = JSON.parse(l)
  if (m.id !== undefined && esperando.has(m.id)) { esperando.get(m.id)(m); esperando.delete(m.id) }
  else if (m.method) console.log('aviso', m.method, JSON.stringify(m.params).slice(0, 200))
})
const pedir = (method, params) => new Promise((r) => { const i = ++id; esperando.set(i, r); p.stdin.write(JSON.stringify({ id: i, method, params }) + '\n') })
await pedir('initialize', { clientInfo: { name: 'iridium-spike', title: 'S-10', version: '0' }, capabilities: null })
p.stdin.write(JSON.stringify({ method: 'initialized' }) + '\n')
const mcp = await pedir('mcpServerStatus/list', { detail: 'toolsAndAuthOnly' })
console.log('mcp', JSON.stringify((mcp.result?.data ?? []).map((s) => ({ n: s.name, auth: s.authStatus, rt: s.runtimeStatus, plugin: s.pluginId, tools: Object.keys(s.tools ?? {}).length, err: s.toolsError }))), mcp.error ? JSON.stringify(mcp.error) : '')
const pl = await pedir('plugin/installed', {})
console.log('plugins', JSON.stringify((pl.result?.marketplaces ?? []).map((m) => ({ mk: m.name, pl: (m.plugins ?? []).map((x) => [x.id, x.name, x.installed, x.enabled]) }))), pl.error ? JSON.stringify(pl.error) : '')
const cfg = await pedir('config/read', {})
console.log('config', JSON.stringify(cfg.result?.config?.plugins ?? cfg.result).slice(0, 600), JSON.stringify(cfg.result?.config?.mcp_servers ?? null).slice(0, 400))
p.kill()
