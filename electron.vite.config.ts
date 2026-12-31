import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'electron-vite'
import { armado } from './tools/armado'

// El mismo para la ventana y para el proceso principal, que lo usa para publicar la versión en uso (T-132).
const ARMADO = JSON.stringify(armado())

export default defineConfig({
  main: {
    define: { __ARMADO__: ARMADO },
    build: {
      rollupOptions: {
        // El arranque de fondo de los plugins (D-373): lo que corre el proceso de Node aparte de cada uno.
        input: {
          index: resolve('src/main/index.ts'),
          'fondo-arranque': resolve('src/main/plugins/fondo-arranque.ts'),
          // El hilo que lee las tarjetas y corre el control (T-303).
          'hilo-proyectos': resolve('src/main/hilo-proyectos.ts'),
        },
        // El SDK queda fuera del paquete: trae su propio Claude Code (05-arquitectura.md › Despliegue).
        // La consola nativa (T-116) también: su .node y OpenConsole.exe van fuera del archivo comprimido.
        external: ['@anthropic-ai/claude-agent-sdk', 'node-pty'],
      },
    },
  },
  preload: {
    build: {
      rollupOptions: {
        // El de las páginas de plugins (frente Plugins, PG-I2): aparte, solo con `$`.
        input: { index: resolve('src/preload/index.ts'), plugin: resolve('src/preload/plugin.ts') },
        // Con sandbox: true el preload tiene que ser CommonJS.
        output: { format: 'cjs', entryFileNames: '[name].cjs' },
      },
    },
  },
  renderer: {
    root: 'src/renderer',
    plugins: [react()],
    define: { __ARMADO__: ARMADO },
    build: {
      rollupOptions: { input: { index: resolve('src/renderer/index.html') } },
    },
  },
})
