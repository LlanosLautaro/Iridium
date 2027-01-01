import { readdirSync, readFileSync } from 'node:fs'
import { defineConfig } from 'vitest/config'

/** Las que miden cuánto tarda algo: las que usan `tests/preparar/velocidad.ts`. */
const lasDeVelocidad = () =>
  readdirSync('tests', { recursive: true, encoding: 'utf8' })
    .map((a) => `tests/${a.replaceAll('\\', '/')}`)
    .filter((a) => a.endsWith('.test.ts') && readFileSync(a, 'utf8').includes('preparar/velocidad'))

export default defineConfig(({ mode }) => {
  // `pnpm velocidad` (T-442): solo esas, de a una, y ahí sí se exige el tiempo.
  const velocidad = mode === 'velocidad'
  return {
    test: {
      environment: 'node',
      include: velocidad ? lasDeVelocidad() : ['tests/**/*.test.ts'],
      fileParallelism: !velocidad,
      globalSetup: ['tests/preparar/temporal.ts'],
      setupFiles: ['tests/preparar/espera.ts'],
      // Las que crean repositorios lanzan decenas de procesos de git: con la PC cargada pasan los 5 s de Vitest (T-327).
      testTimeout: 60_000,
      hookTimeout: 60_000,
      // Medir la cobertura frena el código: las pruebas de tiempo se saltean (IRIDIUM_COBERTURA).
      env: {
        ...(process.argv.includes('--coverage') ? { IRIDIUM_COBERTURA: '1' } : {}),
        ...(velocidad ? { IRIDIUM_VELOCIDAD: '1' } : {}),
      },
      // `pnpm cobertura` (hito 8): cuánto de la lógica del proceso principal recorren las pruebas.
      coverage: {
        provider: 'v8',
        include: ['src/main/**/*.ts', 'src/compartido/**/*.ts'],
        reporter: ['text-summary', 'json-summary', 'json', 'html'],
        reportsDirectory: 'test-results/cobertura',
      },
    },
  }
})
