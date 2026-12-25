import { defineConfig } from '@playwright/test'

// La app abierta con el motor falso (05-arquitectura.md › Estrategia de pruebas). Antes: pnpm build.
// Las ventanas se abren fuera de la pantalla y de la barra de tareas, y las consolas de Scripts escondidas: el usuario
// puede seguir usando la PC mientras corren (D-072). Para mirarlas: IRIDIUM_OCULTA=0.
process.env.IRIDIUM_OCULTA ??= '1'
// Los enlaces a internet no abren el navegador del usuario: la app los anota y la prueba los mira.
process.env.IRIDIUM_NAVEGADOR = 'falso'
// Sin decir otra cosa, el motor falso: `IRIDIUM_DATOS` no aparta las cuentas de Claude y Codex, y una prueba que se lo
// olvide les mandaría un mensaje de verdad (PA-I18).
process.env.IRIDIUM_MOTOR ||= 'falso'
// Actualizar no arma ni reinicia solo (T-67): las pruebas que lo miran lo prenden con una espera corta.
process.env.IRIDIUM_ACTUALIZAR_SOLO ??= 'no'
// La app de cada prueba se cierra sola si esta tanda desaparece (una terminal que se venció, una conversación cerrada),
// en vez de quedar escondida gastando procesador (D-322).
process.env.IRIDIUM_PADRE = String(process.pid)
export default defineConfig({
  testDir: 'tests/e2e',
  // Antes de empezar, cierra las apps de prueba que una tanda cortada dejó abiertas y borra sus carpetas (D-322).
  globalSetup: './tests/e2e/limpiar-huerfanas.ts',
  timeout: 60_000,
  workers: 1,
  reporter: 'list',
})
