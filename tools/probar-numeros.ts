// Prueba real del comando de los números (En paralelo, PA-I4, D-254 › 4) contra el Claude Code de la PC: instala
// `iridium-numero` en una carpeta de datos descartable, lo pone en el PATH como Iridium y le pide a Haiku, en un
// proyecto descartable con git, que lo corra por su nombre desde su terminal (Git Bash). Gasta un poco de uso.
// Uso: npx jiti tools/probar-numeros.ts <carpeta vacía fuera de este repo>
import { execFileSync } from 'node:child_process'
import { mkdir, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { INSTRUCCION_CENTRO } from '../src/main/core/sesiones.ts'
import { instalarComando, instruccionNumeros, ponerEnPath } from '../src/main/infra/numeros.ts'
import type { EventoMotor } from '../src/main/motor/motor.ts'
import { crearMotorSdk } from '../src/main/motor/sdk.ts'

const base = process.argv[2] ?? ''
if (!base) throw new Error('Falta la carpeta de prueba')
const proyecto = join(base, 'Alfa')
const herramientas = join(base, 'datos', 'herramientas')
await mkdir(join(proyecto, 'docs'), { recursive: true })
await writeFile(join(proyecto, 'docs', 'decisiones.md'), '# Decisiones\n\n## D-41 — Una\n')
execFileSync('git', ['-C', proyecto, 'init', '-q'])
await instalarComando(resolve(import.meta.dirname, '..', 'recursos', 'herramientas'), herramientas)
ponerEnPath(herramientas)

const motor = crearMotorSdk({ modelo: 'haiku' })
const t0 = Date.now()
const log = (...a: unknown[]) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)}s]`, ...a)
await new Promise<void>((listo) => {
  const s = motor.abrir(
    {
      carpeta: proyecto,
      conversacion: null,
      instruccion: `${INSTRUCCION_CENTRO} ${instruccionNumeros(herramientas)}`,
      ajuste: { modelo: null, esfuerzo: null },
      tono: null,
    },
    (e: EventoMotor) => {
      if (e.tipo === 'mensaje') log('mensaje', JSON.stringify(e.mensaje).slice(0, 400))
      else if (e.tipo === 'turno') log(JSON.stringify(e))
      if (e.tipo === 'cerrada') listo()
    },
  )
  s.enviar(
    'Necesito el número de una decisión nueva. Pedíselo a Iridium como dice tu instrucción y respondé en una ' +
      'línea con el número y el comando exacto que corriste. No escribas ningún archivo.',
  )
})
