// Para `t432-guiones-terminan.spec.ts`: abre Iridium con datos propios y anota en un archivo los procesos de cada app,
// para que la prueba mire después si siguen vivos. Lo usan un guion y una prueba que fallan a propósito.
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { ElectronApplication } from '@playwright/test'
import { electron } from '../../../tools/abiertas.ts'

const base = process.env.T432_BASE as string

export async function abrir(nombre: string): Promise<ElectronApplication> {
  const datos = join(base, nombre)
  mkdirSync(join(datos, 'proyectos'), { recursive: true })
  writeFileSync(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz: join(datos, 'proyectos') }))
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_OCULTA: '1',
    IRIDIUM_NAVEGADOR: 'falso',
    IRIDIUM_ACTUALIZAR_SOLO: 'no',
    // Que la cierre quien la abrió: sin la vigilancia de D-322, que taparía una que quedó viva.
    IRIDIUM_PADRE: 'no',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  // El de Electron, no el de la consola con la que Playwright lo lanza en Windows.
  appendFileSync(join(base, 'procesos.txt'), `${await app.evaluate(() => process.pid)}\n`)
  return app
}

/** Deja la app sin poder cerrarse por las buenas. */
export const trabar = (app: ElectronApplication) =>
  app.evaluate(({ app }) => void app.on('before-quit', (e) => e.preventDefault()))
