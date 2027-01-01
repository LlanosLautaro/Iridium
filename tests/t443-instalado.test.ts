// T-443: qué le falta instalar a una carpeta para correr una orden. Solo avisa de lo que su `package.json` pide y no está.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { sinInstalar } from '../src/main/infra/instalado'

let raiz: string
beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'instalado-'))
})
afterEach(() => rm(raiz, { recursive: true, force: true }))

const paquete = async (carpeta: string, j: unknown) => {
  await mkdir(carpeta, { recursive: true })
  await writeFile(join(carpeta, 'package.json'), JSON.stringify(j))
}
const instalar = async (carpeta: string, nombre: string, herramienta: string) => {
  await mkdir(join(carpeta, 'node_modules', nombre), { recursive: true })
  await mkdir(join(carpeta, 'node_modules/.bin'), { recursive: true })
  await writeFile(join(carpeta, 'node_modules', nombre, 'package.json'), '{}')
  await writeFile(join(carpeta, 'node_modules/.bin', `${herramienta}.cmd`), '')
}

it('reconoce la herramienta directa, la de un script y la de una parte del proyecto', async () => {
  await paquete(raiz, {
    scripts: {
      test: 'vitest run',
      todo: 'pnpm typecheck && pnpm test',
      typecheck: 'tsc',
      vuelta: 'pnpm vuelta',
    },
    devDependencies: { vitest: '5', typescript: '7', '@playwright/test': '1' },
  })
  const falta = async (orden: string) => (await sinInstalar(orden, raiz))?.herramienta ?? null
  expect(await falta('npx vitest run a')).toBe('vitest')
  expect(await falta('pnpm exec vitest run a')).toBe('vitest')
  expect(await falta('call pnpm test')).toBe('vitest')
  expect(await falta('npx playwright test')).toBe('playwright')
  expect(await falta('pnpm todo')).toBe('tsc')
  expect(await falta('pnpm vuelta')).toBe(null)
  await instalar(raiz, 'typescript', 'tsc')
  expect(await falta('pnpm todo')).toBe('vitest')
  await instalar(raiz, 'vitest', 'vitest')
  expect(await falta('pnpm todo')).toBe(null)
  // Desde una parte vale lo instalado en la raíz; lo suyo que falta se instala ahí.
  await paquete(join(raiz, 'movil'), { devDependencies: { vitest: '5', jest: '30' } })
  await writeFile(join(raiz, 'movil/package-lock.json'), '{}')
  expect(await falta('cd movil && npx vitest')).toBe(null)
  expect(await sinInstalar('cd movil && npx jest', raiz)).toEqual({
    herramienta: 'jest',
    carpeta: join(raiz, 'movil'),
    como: 'npm ci',
  })
})

it('lo que no se sabe no frena: un .bat, otro programa, una carpeta con variables o sin package.json', async () => {
  const nada = async (orden: string) => expect(await sinInstalar(orden, raiz), orden).toBe(null)
  await nada('npx vitest run')
  await paquete(raiz, { devDependencies: { vitest: '5' } })
  for (const orden of [
    'probar.bat',
    'python -m pytest',
    '"C:\\Program Files\\Git\\bin\\bash.exe" -c "vitest"',
    'cd %TEMP% && npx vitest',
    'npx jest',
    'node tools/x.mjs',
  ])
    await nada(orden)
})
