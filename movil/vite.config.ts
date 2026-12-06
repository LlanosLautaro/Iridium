// La app del celular se arma con Vite como la ventana de la PC, y toma de la PC los tokens, las piezas y la forma de
// lo que se dicen (`src/compartido/celular.ts`), sin nada de `main/`.
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  root: __dirname,
  base: './',
  plugins: [react()],
  // Una sola copia de React: los componentes que vienen de la PC (`Icono`) usan la de la app.
  resolve: { alias: { '@iridium': resolve(__dirname, '..') }, dedupe: ['react', 'react-dom'] },
  server: { port: 5191, strictPort: true, fs: { allow: [resolve(__dirname, '..')] } },
  build: { outDir: 'dist', emptyOutDir: true, target: 'es2022' },
})
