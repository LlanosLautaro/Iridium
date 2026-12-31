// T-432: un guion o una prueba que falla con dos Iridium abiertos, uno que no terminó de abrir y otro que no se deja
// cerrar, no deja ninguno vivo; y otro Iridium, que no es suyo, sigue abierto. Con el tope cumplido, el guion dice en
// qué paso estaba y sale con error.
import { spawn } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'
import { anotarProceso } from '../../tools/guion'

let base: string

test.beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-e2e-t432-'))
})
test.afterEach(async () => {
  await cerrarAbiertas()
  await rm(base, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

const vivo = (pid: number) => {
  try {
    process.kill(pid, 0)
    return true
  } catch {
    return false
  }
}

/** El Iridium de otro: lo abre esta prueba, no el guion. */
async function ajeno(): Promise<number> {
  const datos = join(base, 'ajeno')
  await mkdir(join(datos, 'proyectos'), { recursive: true })
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz: join(datos, 'proyectos') }))
  const env = { ...process.env, IRIDIUM_DATOS: datos, IRIDIUM_REVISION: 'no' } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  await app.firstWindow()
  return app.evaluate(() => process.pid)
}

function correr(args: string[], extra: Record<string, string> = {}) {
  const p = anotarProceso(
    spawn(process.execPath, args, {
      env: { ...process.env, T432_BASE: base, ...extra },
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    }),
  )
  let salida = ''
  for (const s of [p.stdout, p.stderr])
    s.on('data', (d) => {
      salida += d
    })
  return new Promise<{ codigo: number | null; salida: string }>((listo) =>
    p.once('close', (codigo) => listo({ codigo, salida })),
  )
}
const suyos = async () => (await readFile(join(base, 'procesos.txt'), 'utf8')).trim().split('\n').map(Number)

/** Las dos que abrió ya no están, y la de otro sigue. */
async function mirarProcesos(otro: number): Promise<void> {
  const pids = await suyos()
  expect(pids).toHaveLength(2)
  await expect.poll(() => pids.filter(vivo), { timeout: 5000 }).toEqual([])
  expect(vivo(otro)).toBe(true)
}

test('un guion que falla con la segunda app sin terminar de abrir no deja ninguna viva', async () => {
  const otro = await ajeno()
  const { codigo, salida } = await correr(['--experimental-strip-types', 'tests/e2e/t432/guion.ts'])
  expect(salida).toContain('» esperar algo que no llega')
  expect(salida).toContain('limpio')
  expect(codigo, salida).toBe(1)
  await mirarProcesos(otro)
})

test('una prueba de Playwright que falla igual, tampoco', async () => {
  const otro = await ajeno()
  const { codigo, salida } = await correr([
    'node_modules/@playwright/test/cli.js',
    'test',
    '-c',
    'tests/e2e/t432/playwright.config.ts',
  ])
  expect(salida).toContain('1 failed')
  expect(codigo, salida).toBe(1)
  await mirarProcesos(otro)
})

test('con el tope cumplido, el guion dice en qué paso estaba, cierra todo y sale con error', async () => {
  const otro = await ajeno()
  const { codigo, salida } = await correr(
    ['--experimental-strip-types', 'tests/e2e/t432/guion.ts', 'espera'],
    { IRIDIUM_TOPE_MIN: '0.25' },
  )
  expect(salida).toContain('Pasó el tope de 0.25 min en el paso «esperar algo que no llega»')
  expect(salida).toContain('limpio')
  expect(codigo, salida).toBe(1)
  await mirarProcesos(otro)
})
