// S-10: lo que se sabe del app-server de Codex sin mandar mensajes al modelo.
import { spawn } from 'node:child_process'
import { createInterface } from 'node:readline'
const exe = 'node_modules/@openai/codex-win32-x64/vendor/x86_64-pc-windows-msvc/bin/codex.exe'
const raizSkills = process.argv[2]
const p = spawn(exe, ['app-server'], { stdio: ['pipe', 'pipe', 'inherit'] })
let id = 0; const esperando = new Map()
createInterface({ input: p.stdout }).on('line', (l) => {
  const m = JSON.parse(l)
  if (m.id !== undefined && esperando.has(m.id)) { esperando.get(m.id)(m); esperando.delete(m.id) }
})
const pedir = (method, params) => new Promise((r) => { const i = ++id; esperando.set(i, r); p.stdin.write(JSON.stringify({ id: i, method, params }) + '\n') })
const t0 = Date.now()
const corto = (o) => JSON.stringify(o).slice(0, 700)
console.log('initialize', corto(await pedir('initialize', { clientInfo: { name: 'iridium-spike', title: 'S-10', version: '0' }, capabilities: null })))
p.stdin.write(JSON.stringify({ method: 'initialized' }) + '\n')
const cuenta = await pedir('account/read', {})
console.log('account/read', corto({ tipo: cuenta.result?.account?.type, plan: cuenta.result?.account?.planType, err: cuenta.error }))
console.log('rateLimits', corto(await pedir('account/rateLimits/read', {})))
const mod = await pedir('model/list', {})
console.log('model/list', corto((mod.result?.data ?? []).map((m) => [m.id ?? m.model, m.supportedReasoningEfforts?.map((e) => e.reasoningEffort ?? e)])), mod.error ?? '')
console.log('skills/extraRoots/set', corto(await pedir('skills/extraRoots/set', { extraRoots: [raizSkills] })))
const sk = await pedir('skills/list', { forceReload: true })
console.log("skills/list", JSON.stringify((sk.result?.data ?? []).flatMap((d) => d.skills.map((s) => s.name + "|" + s.scope))), JSON.stringify(sk.result?.data?.[0]?.errors ?? ""))
const th = await pedir('thread/list', { limit: 3 })
console.log('thread/list', corto((th.result?.data ?? []).map((t) => [t.id, t.cwd, t.preview?.slice(0, 40)])), th.error ?? '')
console.log('ms', Date.now() - t0)
p.kill()
