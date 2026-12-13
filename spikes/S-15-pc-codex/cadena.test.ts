// T-264: la cadena entera con el Codex real y el motor de Iridium (gasta un turno chico): la consola de la PC al día con
// la app de escritorio de hoy (codexEscritorio), su ayudante propio, y el turno de la PC (T-234): otra conversación tiene
// la PC los primeros 15 s y la consola de Codex espera hasta que la suelta. Después Codex mira las apps abiertas.
// Uso: pnpm exec vitest run --config spikes/S-15-pc-codex/vitest.config.ts
import { expect, it } from 'vitest'
import { decisionTurnoPc, sesionPcCodex } from '../../src/compartido/turno-pc'
import { TurnoPc } from '../../src/main/app/turno-pc'
import { consolaDelComplementoPc, recursosCodexEscritorio } from '../../src/main/infra/codex-escritorio'
import { servirMcp } from '../../src/main/infra/mcp-iridium'
import { crearMotorCodex } from '../../src/main/motor/codex'

it('Codex usa la PC desde Iridium y espera su turno', async () => {
  const t0 = Date.now()
  const log = (...a: unknown[]) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)}s]`, ...a)
  const turno = new TurnoPc({ alCambiar: (e) => log('turno:', JSON.stringify(e)) })
  const carpeta = process.cwd()
  let pidioCodex = 0
  const servidor = await servirMcp(
    () => {
      throw new Error('sin conector en esta prueba')
    },
    0,
    async (c, cuerpo, senal) => {
      const e = JSON.parse(cuerpo)
      log('hook de Codex:', e.tool_name)
      pidioCodex = Date.now()
      const r = await turno.pedir(sesionPcCodex(e.session_id), c, senal)
      log('hook de Codex: respuesta', r)
      return decisionTurnoPc(r, turno.estado().tiene)
    },
  )
  const motor = crearMotorCodex({
    iridium: () => servidor.conexion(carpeta),
    turnoPc: turno,
    codexEscritorio: async () => {
      const recursos = await recursosCodexEscritorio()
      return recursos ? { recursos, cua: await consolaDelComplementoPc() } : null
    },
  })
  await turno.pedir('claude-otra', 'C:\Proyectos\Alfa')
  let solto = 0
  setTimeout(() => {
    log('la otra suelta la PC')
    solto = Date.now()
    turno.soltar('claude-otra')
  }, 15_000)
  let respuesta = ''
  let usoPc = 0
  let listo: () => void = () => {}
  const cerrada = new Promise<void>((r) => (listo = r))
  const sesion = motor.abrir(
    {
      carpeta,
      conversacion: null,
      instruccion: 'Prueba de Iridium.',
      ajuste: { modelo: 'codex:gpt-5.6-luna', esfuerzo: 'low' },
      tono: null,
      navegador: false,
      pcPrendida: true,
    },
    (e) => {
      if (e.tipo === 'mensaje') {
        const m = e.mensaje as { tipo: string; texto?: string; ahora?: string; final?: boolean }
        log('mensaje', m.tipo, m.ahora ?? '', (m.texto ?? '').slice(0, 300))
        if (m.ahora === 'Usando la PC') usoPc++
        if (m.final) respuesta = m.texto ?? ''
      }
      if (e.tipo === 'turno') log('turno terminado', e.resultado, e.motivo)
      if (e.tipo === 'cerrada') listo()
    },
  )
  sesion.enviar(
    'Usá la herramienta js de cua_repl con exactamente `await cua.getState();` y respondé en una línea cuántas apps ves y si anduvo (si falló, el error tal cual). No hagas nada más.',
  )
  await cerrada
  motor.cerrar()
  await servidor.cerrar()
  log('respuesta:', respuesta)
  expect(pidioCodex).toBeGreaterThan(0)
  expect(solto).toBeGreaterThan(0)
  expect(usoPc).toBeGreaterThan(0)
  expect(respuesta).not.toMatch(/fall|error|unavailable/i)
}, 240_000)
