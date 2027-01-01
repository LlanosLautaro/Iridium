import { defineConfig } from '@playwright/test'

// Solo para `falla.prueba.ts`, que la corre `t432-guiones-terminan.spec.ts`.
export default defineConfig({
  testDir: '.',
  testMatch: '*.prueba.ts',
  outputDir: process.env.T432_BASE ? `${process.env.T432_BASE}/resultados` : 'resultados',
  timeout: 60_000,
  workers: 1,
  reporter: 'line',
})
