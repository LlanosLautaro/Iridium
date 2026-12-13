// T-264: ¿arranca la consola de la PC de Codex (node_repl, cua_repl) desde el Codex de Iridium? Sin gastar.
// Uso: node estado.mjs <codex.exe> [config.json]  — config.json: lo que va en `config` de thread/start.
import { spawn } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { createInterface } from 'node:readline'
const exe = process.argv[2]
const config = process.argv[3] ? JSON.parse(readFileSync(process.argv[3], 'utf8')) : undefined
const p = spawn(exe, ['app-server'], { stdio: ['pipe', 'pipe', 'pipe'] })
p.stderr.on('data', (d) => { const s = String(d); if (/node_repl|cua_repl|mcp/i.test(s)) process.stdout.write('  stderr: ' + s.slice(0, 600)) })
let id = 0; const esperando = new Map()
createInterface({ input: p.stdout }).on('line', (l) => {
  const m = JSON.parse(l)
  if (m.id !== undefined && esperando.has(m.id)) { esperando.get(m.id)(m); esperando.delete(m.id) }
  else if (m.method && /mcp|startup|error|warning/i.test(m.method)) console.log('  ·', m.method, JSON.stringify(m.params).slice(0, 400))
})
const pedir = (method, params) => new Promise((r) => { const i = ++id; esperando.set(i, r); p.stdin.write(JSON.stringify({ id: i, method, params }) + '\n') })
await pedir('initialize', { clientInfo: { name: 'iridium-spike', title: 'S-15', version: '0' }, capabilities: { experimentalApi: true } })
p.stdin.write(JSON.stringify({ method: 'initialized' }) + '\n')
const t = await pedir('thread/start', { cwd: process.cwd(), ephemeral: true, approvalPolicy: 'never', sandbox: 'read-only', ...(config ? { config } : {}) })
if (t.error) { console.log('error', JSON.stringify(t.error)); p.kill(); process.exit() }
const tid = t.result.thread.id
await new Promise((r) => setTimeout(r, 15000))
const mcp = await pedir('mcpServerStatus/list', { detail: 'toolsAndAuthOnly', threadId: tid })
for (const s of mcp.result?.data ?? []) if (/repl|computer/i.test(s.name)) console.log(s.name, s.runtimeStatus ?? s.status, s.pluginId ?? '', Object.keys(s.tools ?? {}).join(','), JSON.stringify(s.error ?? s.startupError ?? '').slice(0,300))
if (mcp.error) console.log(JSON.stringify(mcp.error))
p.kill(); process.exit()
