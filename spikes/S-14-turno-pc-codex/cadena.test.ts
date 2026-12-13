// T-234: la cadena entera con el Codex real (gasta un turno chico): el hook de Iridium (hooksTurnoPc, con su huella
// aprendida por conConfianza), el curl de Windows, el servidor del conector y el TurnoPc. Como la PC de Codex no
// arranca en esta PC (node_repl: «no encuentra la ruta»), la «PC» es list_projects de codebase-memory: otra
// conversación tiene la PC los primeros 15 s y la herramienta de Codex espera hasta que la suelta.
// Uso: CODEX_EXE=<codex.exe> pnpm exec vitest run --config spikes/S-14-turno-pc-codex/vitest.config.ts
import { it } from 'vitest'
import { spawn } from 'node:child_process'
import { createInterface } from 'node:readline'
import { TurnoPc } from '../../src/main/app/turno-pc'
import { decisionTurnoPc, sesionPcCodex } from '../../src/compartido/turno-pc'
import { servirMcp } from '../../src/main/infra/mcp-iridium'
import { conConfianza, hooksTurnoPc } from '../../src/main/motor/codex'

it('la cadena entera con el Codex real', async () => {
  const t0 = Date.now()
  const log = (...a: unknown[]) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)}s]`, ...a)
  const turno = new TurnoPc({ alCambiar: (e) => log('turno:', JSON.stringify(e)) })
  const carpeta = process.cwd()
  const servidor = await servirMcp(
    () => {
      throw new Error('sin conector en esta prueba')
    },
    0,
    async (c, cuerpo, senal) => {
      const e = JSON.parse(cuerpo)
      log('hook de Codex:', e.tool_name, e.session_id)
      const r = await turno.pedir(sesionPcCodex(e.session_id), c, senal)
      log('hook de Codex: respuesta', r)
      return decisionTurnoPc(r, turno.estado().tiene)
    },
  )
  const hooks = hooksTurnoPc(servidor.conexion(carpeta))
  hooks.PreToolUse[0].matcher = '^mcp__codebase_memory__'
  // CADENA_ROTA=1: Iridium no contesta (otro puerto): la herramienta no tiene que correr.
  if (process.env.CADENA_ROTA)
    hooks.PreToolUse[0].hooks[0].command = hooks.PreToolUse[0].hooks[0].command.replace(/127\.0\.0\.1:\d+/, '127.0.0.1:9')

  const p = spawn(process.env.CODEX_EXE as string, ['app-server'], { stdio: ['pipe', 'pipe', 'ignore'] })
  let id = 0
  const esperando = new Map<number, (m: any) => void>()
  let fin = () => {}
  const termino = new Promise<void>((r) => (fin = r))
  createInterface({ input: p.stdout }).on('line', (l) => {
    const m = JSON.parse(l)
    if (m.id !== undefined && esperando.has(m.id)) {
      esperando.get(m.id)!(m.error ? { error: m.error } : m.result)
      esperando.delete(m.id)
      return
    }
    if (m.method === 'item/started' && m.params.item.type === 'mcpToolCall') log('Codex usa', m.params.item.tool)
    if (m.method === 'item/completed' && m.params.item.type === 'mcpToolCall') log('Codex terminó', m.params.item.tool, m.params.item.status)
    if (m.method === 'item/completed' && m.params.item.type === 'agentMessage') log('Codex dice:', m.params.item.text)
    if (m.method === 'hook/completed') log('hook:', JSON.stringify(m.params.run).slice(0, 600))
    if (m.method === 'turn/completed') fin()
  })
  const pedir = (method: string, params: unknown) =>
    new Promise<any>((r) => {
      const i = ++id
      esperando.set(i, r)
      p.stdin.write(`${JSON.stringify({ id: i, method, params })}\n`)
    })
  await pedir('initialize', { clientInfo: { name: 'iridium-prueba', title: 'T-234', version: '0' }, capabilities: null })
  p.stdin.write(`${JSON.stringify({ method: 'initialized' })}\n`)
  const config = await conConfianza({ pedir }, carpeta, { hooks }, new Map())
  log('huella:', JSON.stringify(config?.hooks?.state))
  // Otra conversación tiene la PC los primeros 15 s.
  await turno.pedir('claude-otra', 'C:\Proyectos\Alfa')
  setTimeout(() => {
    log('la otra suelta la PC')
    turno.soltar('claude-otra')
  }, 15_000)
  const th = await pedir('thread/start', { cwd: carpeta, ephemeral: true, approvalPolicy: 'never', sandbox: 'danger-full-access', config })
  const hilo = th.thread.id
  await pedir('turn/start', {
    threadId: hilo,
    model: 'gpt-5.6-luna',
    effort: 'low',
    input: [{ type: 'text', text: 'Usá la herramienta list_projects del conector codebase-memory y respondé en una línea cuántos proyectos devolvió.', text_elements: [] }],
  })
  await termino
  turno.soltar(sesionPcCodex(hilo))
  p.kill()
  await servidor.cerrar()

}, 180_000)
