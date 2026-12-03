// Prueba real de los subagentes en la conversación (frente Paridad, T-156, D-247) contra el Claude Code de la PC, con un
// modelo barato y una carpeta descartable: le pide a la IA que lance un subagente que lea dos archivos, muestra cada
// evento `agente` que llega en vivo y después lee la conversación guardada (el subagente tiene que volver con lo que
// hizo y gastó). Gasta un poco de uso.
// Uso: npx jiti tools/probar-subagentes.ts <carpeta vacía fuera de este repo>
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { lineaDeAgente } from '../src/compartido/agentes.ts'
import { INSTRUCCION_CENTRO } from '../src/main/core/sesiones.ts'
import type { EventoMotor } from '../src/main/motor/motor.ts'
import { crearMotorSdk } from '../src/main/motor/sdk.ts'

const carpeta = process.argv[2] ?? ''
if (!carpeta) throw new Error('Falta la carpeta de prueba')
await mkdir(carpeta, { recursive: true })
await writeFile(join(carpeta, 'uno.txt'), 'La primera clave es: girasol.\n')
await writeFile(join(carpeta, 'dos.txt'), 'La segunda clave es: tornado.\n')

const motor = crearMotorSdk({ modelo: 'haiku' })
const t0 = Date.now()
const log = (...a: unknown[]) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)}s]`, ...a)

const texto =
  'Usá la herramienta Agent una sola vez, con subagent_type "general-purpose", para que un subagente lea uno.txt y ' +
  'dos.txt de esta carpeta y te diga las dos claves. No los leas vos. Respondé en una línea con las dos claves.'
const id = await new Promise<string | null>((listo) => {
  let id: string | null = null
  const s = motor.abrir(
    {
      carpeta,
      conversacion: null,
      instruccion: INSTRUCCION_CENTRO,
      ajuste: { modelo: null, esfuerzo: null },
      tono: null,
    },
    (e: EventoMotor) => {
      if (e.tipo === 'conversacion') id = e.id
      if (e.tipo === 'mensaje') log('mensaje', JSON.stringify(e.mensaje).slice(0, 300))
      else if (e.tipo === 'agente')
        log('agente', e.agente.estado, '·', lineaDeAgente(e.agente), '·', JSON.stringify(e.agente.pasos))
      else if (e.tipo === 'turno') log(JSON.stringify(e))
      if (e.tipo === 'cerrada') listo(id)
    },
  )
  s.enviar(texto)
})
if (id) {
  const guardados = (await motor.mensajes(carpeta, id)).filter((m) => m.tipo === 'herramienta' && m.agente)
  for (const m of guardados)
    if (m.tipo === 'herramienta' && m.agente)
      log(
        'guardado:',
        m.objeto,
        '·',
        m.agente.tipo,
        '·',
        lineaDeAgente(m.agente),
        '·',
        JSON.stringify(m.agente.pasos),
      )
  if (guardados.length === 0) log('guardado: sin subagentes')
}
