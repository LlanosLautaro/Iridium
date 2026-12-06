// El conector de Iridium (T-118) con la IA de verdad: abre el servidor como Iridium, con la biblioteca de este repo y
// un control de mentira, y una conversación en una carpeta descartable le pide a la IA que busque en la biblioteca, lea
// una entrada y revise los formatos. Muestra qué herramientas usó y qué contestó. Gasta un poco de uso.
// Uso: npx jiti tools/probar-conector.ts claude|codex <carpeta vacía fuera de este repo> [modelo]
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { leerBibliotecaParaIa } from '../src/main/app/biblioteca'
import { servirMcp } from '../src/main/infra/mcp-iridium'
import { crearMotorCodex } from '../src/main/motor/codex'
import type { EventoMotor, Motor } from '../src/main/motor/motor'
import { crearMotorSdk } from '../src/main/motor/sdk'

const [ia = 'claude', carpeta = '', modelo] = process.argv.slice(2)
if (!carpeta) throw new Error('Falta la carpeta descartable')
await mkdir(carpeta, { recursive: true })
await writeFile(
  join(carpeta, '.proyecto.json'),
  JSON.stringify({ version: 1, estado: 'idea', tipo: 'herramienta' }),
)

const usadas: string[] = []
const servidor = await servirMcp(() => ({
  version: 'prueba',
  biblioteca: () =>
    leerBibliotecaParaIa(join(process.cwd(), 'recursos', 'plugins', 'iridium', 'skills', 'biblioteca')),
  tipo: async () => 'herramienta',
  revisar: async () => {
    usadas.push('revisar_formatos')
    return 'El control de Iridium no encontró nada mal escrito.'
  },
}))
const iridium = () => servidor.conexion(carpeta)
const motor: Pick<Motor, 'abrir'> =
  ia === 'codex' ? crearMotorCodex({ iridium }) : crearMotorSdk({ modelo: modelo ?? 'haiku', iridium })

const t0 = Date.now()
const log = (...a: unknown[]) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)}s]`, ...a)
const pedido =
  'Usá solo las herramientas del conector «iridium», sin leer archivos: 1) buscá en la biblioteca «pruebas ventanas»; ' +
  '2) leé la entrada que encuentres; 3) corré revisar_formatos. Después decime en dos líneas el título de la entrada ' +
  'y qué dijo el control.'

await new Promise<void>((listo) => {
  const s = motor.abrir(
    {
      carpeta,
      conversacion: null,
      instruccion: 'Prueba del conector de Iridium.',
      ajuste: { modelo: ia === 'codex' ? (modelo ?? null) : null, esfuerzo: ia === 'codex' ? 'low' : null },
      tono: null,
    },
    (e: EventoMotor) => {
      if (e.tipo === 'mensaje') log(JSON.stringify(e.mensaje).slice(0, 300))
      else if (e.tipo !== 'uso' && e.tipo !== 'contexto') log(JSON.stringify(e).slice(0, 300))
      if (e.tipo === 'cerrada') listo()
    },
  )
  s.enviar(pedido)
})
log('revisar_formatos llegó al servidor:', usadas.length, 'vez/veces')
await servidor.cerrar()
process.exit(0)
