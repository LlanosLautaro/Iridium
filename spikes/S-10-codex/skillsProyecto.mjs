// T-176: qué skills ve Codex de un proyecto (.claude/skills y .agents/skills) y de una raíz extra, sin gastar.
import { spawn } from 'node:child_process'
import { createInterface } from 'node:readline'
const exe = 'node_modules/@openai/codex-win32-x64/vendor/x86_64-pc-windows-msvc/bin/codex.exe'
const [proyecto, raiz] = process.argv.slice(2)
const p = spawn(exe, ['app-server'], { stdio: ['pipe', 'pipe', 'ignore'] })
let id = 0; const esperando = new Map()
createInterface({ input: p.stdout }).on('line', (l) => { const m = JSON.parse(l); if (m.id !== undefined && esperando.has(m.id)) { esperando.get(m.id)(m); esperando.delete(m.id) } })
const pedir = (method, params) => new Promise((r) => { const i = ++id; esperando.set(i, r); p.stdin.write(JSON.stringify({ id: i, method, params }) + '\n') })
await pedir('initialize', { clientInfo: { name: 'iridium-spike', title: 'T-176', version: '0' }, capabilities: null })
p.stdin.write(JSON.stringify({ method: 'initialized' }) + '\n')
if (raiz) console.log('extraRoots', JSON.stringify((await pedir('skills/extraRoots/set', { extraRoots: [raiz] })).error ?? 'ok'))
const sk = await pedir('skills/list', { cwds: [proyecto], forceReload: true })
for (const d of sk.result?.data ?? []) console.log(d.cwd, JSON.stringify(d.skills.map((s) => `${s.name}|${s.scope}`).filter((s) => !s.includes('|system'))), JSON.stringify(d.errors ?? []))
if (sk.error) console.log(JSON.stringify(sk.error))
p.kill()
