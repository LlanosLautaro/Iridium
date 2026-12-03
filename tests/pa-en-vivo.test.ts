// T-141 (frente Paridad): lo que hace la IA ahora, en palabras. Las reglas de `compartido/en-vivo.ts` y que las dos
// IA las den con cada herramienta (`describirHerramienta` de Claude, `herramientasDe` de Codex).
import { describe, expect, it } from 'vitest'
import { ahoraDeArchivo, ahoraDeComando, ahoraDeHerramienta, EN_LA_CONSOLA } from '../src/compartido/en-vivo'
import { herramientasDe } from '../src/main/motor/codex'
import { describirHerramienta } from '../src/main/motor/sdk'

describe('ahoraDeComando: los comandos de consola, por cómo empiezan', () => {
  it.each([
    ['git commit -m "x"', 'Guardando en Git'],
    ['git push', 'Guardando en Git'],
    ['git status --short', 'Mirando Git'],
    ['pnpm test', 'Corriendo las pruebas'],
    ['pnpm vitest run tests/a.test.ts', 'Corriendo las pruebas'],
    ['npx vitest', 'Corriendo las pruebas'],
    ['pnpm e2e', 'Probando la app'],
    ['pnpm exec playwright test', 'Probando la app'],
    ['pnpm build', 'Armando la app'],
    ['pnpm armar', 'Armando la app'],
    ['pnpm typecheck', 'Revisando el código'],
    ['pnpm lint', 'Revisando el código'],
    ['pnpm install', 'Instalando'],
    ['npm install', 'Instalando'],
    ['grep -rn "x" src', 'Buscando'],
    ['rg x', 'Buscando'],
    ['ls docs', 'Buscando'],
    ['find . -name "*.md"', 'Buscando'],
    ['cat docs/estado.md', 'Leyendo'],
    ['Get-Content docs/estado.md', 'Leyendo'],
    ['python script.py', EN_LA_CONSOLA],
  ])('%s → %s', (comando, ahora) => {
    expect(ahoraDeComando(comando)).toBe(ahora)
  })

  it('mira el comando de verdad: sin el cd del principio, las variables ni el powershell que lo envuelve', () => {
    expect(ahoraDeComando('cd "D:/PROYECTOS/Alfa" && pnpm test 2>&1 | tail -5')).toBe('Corriendo las pruebas')
    expect(ahoraDeComando('CI=1 pnpm e2e')).toBe('Probando la app')
    expect(ahoraDeComando('powershell.exe -Command "git push"')).toBe('Guardando en Git')
    expect(ahoraDeComando(null)).toBe(EN_LA_CONSOLA)
  })
})

describe('ahoraDeHerramienta: cada herramienta de Claude Code', () => {
  it.each([
    ['Read', { file_path: 'a.ts' }, 'Leyendo'],
    ['Edit', { file_path: 'src/a.ts' }, 'Editando código'],
    ['Write', { file_path: 'docs/estado.md' }, 'Editando la documentación'],
    ['Grep', { pattern: 'x' }, 'Buscando'],
    ['Glob', { pattern: '*.md' }, 'Buscando'],
    ['WebSearch', { query: 'x' }, 'Buscando en la web'],
    ['WebFetch', { url: 'https://x' }, 'Leyendo una página'],
    ['Agent', {}, 'Delegando en un agente'],
    ['TodoWrite', {}, 'Ordenando tareas'],
    ['Skill', { skill: 'iridium' }, 'Usando una skill'],
    ['mcp__claude-in-chrome__navigate', {}, 'En el navegador'],
    ['mcp__pc__Click', {}, 'Usando la PC'],
    ['Bash', { command: 'pnpm lint', description: 'Revisa el código' }, 'Revisando el código'],
  ])('%s → %s', (nombre, entrada, ahora) => {
    expect(ahoraDeHerramienta(nombre, entrada)).toBe(ahora)
  })

  it('un archivo .md es documentación; lo demás, código', () => {
    expect(ahoraDeArchivo('docs/ux.MD')).toBe('Editando la documentación')
    expect(ahoraDeArchivo('src/a.tsx')).toBe('Editando código')
  })
})

describe('las dos IA lo dan con cada herramienta', () => {
  it('Claude: el comando sale de lo que corre, aunque el paso muestre su descripción', () => {
    expect(
      describirHerramienta('Bash', { command: 'pnpm test', description: 'Corre las pruebas' }, 'D:/Alfa'),
    ).toEqual({
      accion: 'Ejecutó',
      objeto: 'Corre las pruebas',
      ahora: 'Corriendo las pruebas',
    })
  })

  it('Codex: comandos, archivos y la PC', () => {
    expect(
      herramientasDe(
        { type: 'commandExecution', command: 'powershell.exe -Command "git status"' },
        'D:/Alfa',
      ),
    ).toEqual([{ tipo: 'herramienta', accion: 'Ejecutó', objeto: 'git status', ahora: 'Mirando Git' }])
    expect(
      herramientasDe(
        { type: 'fileChange', changes: [{ path: 'D:/Alfa/docs/estado.md', kind: 'update' }] },
        'D:/Alfa',
      ),
    ).toEqual([
      { tipo: 'herramienta', accion: 'Editó', objeto: 'docs/estado.md', ahora: 'Editando la documentación' },
    ])
    expect(herramientasDe({ type: 'mcpToolCall', server: 'pc', tool: 'Click' }, 'D:/Alfa')).toMatchObject([
      { ahora: 'Usando la PC' },
    ])
  })
})
