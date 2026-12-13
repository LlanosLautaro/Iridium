// El hook de prueba: anota lo que recibe, espera 6 s y deja seguir o niega (con «negar»).
import { appendFileSync, readFileSync } from 'node:fs'
const entrada = readFileSync(0, 'utf8')
appendFileSync(new URL('./hook.log', import.meta.url), `${new Date().toISOString()} ${process.argv[2] ?? ''} ${entrada}\n`)
await new Promise((r) => setTimeout(r, 6000))
if (process.argv[2] === 'negar')
  console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: 'La PC la tiene Alfa: seguí con otra cosa.' } }))
appendFileSync(new URL('./hook.log', import.meta.url), `${new Date().toISOString()} fin\n`)
