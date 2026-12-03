// Frente OpenAI: el Codex real con la cuenta de ChatGPT de esta PC, por la misma frontera que usa Iridium
// (`src/main/motor/codex.ts`). Sin argumentos no gasta: la cuenta, el uso, los modelos y si cargan las skills de
// Iridium. Con `--gastar <modelo>`, un turno chico con ese modelo y el esfuerzo más bajo en una carpeta descartable
// fuera del repo, y después la conversación guardada como la lee Iridium. Se corre con `npx jiti`.
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { crearMotorCodex } from '../src/main/motor/codex'
import type { EventoMotor } from '../src/main/motor/motor'

const i = process.argv.indexOf('--gastar')
const modelo = i >= 0 ? process.argv[i + 1] : null
const motor = crearMotorCodex({ plugins: [join(process.cwd(), 'recursos', 'plugins', 'iridium')] })
const t0 = Date.now()
const cuenta = await motor.cuenta()
console.log('cuenta', JSON.stringify({ plan: cuenta?.plan, uso: cuenta?.uso }), `${Date.now() - t0} ms`)
for (const m of cuenta?.modelos ?? [])
  console.log('  modelo', m.id, '·', m.descripcion, '·', m.esfuerzos.join(','))
// Los conectores de Codex como los ve Ajustes › Capacidades (OA-I3), sin gastar.
for (const c of await motor.capacidades()) console.log('  conector', c.nombre, '·', c.estado)

if (modelo) {
  const carpeta = await mkdtemp(join(tmpdir(), 'iridium-codex-'))
  const eventos: EventoMotor[] = []
  const t1 = Date.now()
  await new Promise<void>((listo) => {
    const s = motor.abrir(
      {
        carpeta,
        conversacion: null,
        instruccion: 'Trabajás desde Iridium. Nadie mira esta sesión en vivo: no preguntes.',
        ajuste: { modelo: `codex:${modelo}`, esfuerzo: 'low' },
        tono: null,
      },
      (e) => {
        eventos.push(e)
        if (e.tipo === 'mensaje') console.log('  ', JSON.stringify(e.mensaje).slice(0, 160))
        if (e.tipo === 'turno' || e.tipo === 'contexto' || e.tipo === 'conversacion')
          console.log(' ', JSON.stringify(e))
        if (e.tipo === 'cerrada') listo()
      },
    )
    s.enviar(
      'Creá hola.txt con el texto OK y respondé solo «listo». Además decime en una línea qué skills de Iridium tenés disponibles.',
    )
  })
  console.log(
    'turno',
    `${Date.now() - t1} ms`,
    'hola.txt:',
    await readFile(join(carpeta, 'hola.txt'), 'utf8').catch(() => 'no está'),
  )
  const lista = await motor.conversaciones(carpeta)
  console.log('conversaciones', JSON.stringify(lista))
  if (lista[0])
    console.log('mensajes', JSON.stringify(await motor.mensajes(carpeta, lista[0].id)).slice(0, 600))
  console.log('uso después', JSON.stringify((await motor.cuenta())?.uso))
  motor.cerrar()
  await new Promise((r) => setTimeout(r, 1000))
  await rm(carpeta, { recursive: true, force: true, maxRetries: 5 }).catch(() => null)
}
motor.cerrar()
