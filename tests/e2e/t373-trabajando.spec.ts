// Las IA que trabajan, en la barra de abajo (T-373), con la app abierta y el motor falso: el total, la lista por
// proyecto y el clic que abre el chat de cada una.
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, _electron as electron, expect, type Page, test } from '@playwright/test'
import type { ApiIridium } from '../../src/compartido/puente'
import { AJUSTE_AVANCE_INICIAL } from '../../src/main/core/avance'

let raiz: string
let datos: string
let abiertas: ElectronApplication[] = []
const FRENTES = ['Armas', 'Sonido', 'Misiones y encargos', 'Comercio entre jugadores y facciones']
const claveDe = (f: string) => f.toLowerCase().replaceAll(' ', '-')
const ficha = JSON.stringify({
  version: 1,
  descripcion: 'Un proyecto',
  estado: 'en-desarrollo',
  etiquetas: [],
  icono: null,
  archivado: false,
  reemplazadoPor: null,
})
const alfa = () => join(raiz, 'Alfa')
const git = (...args: string[]) => execFileSync('git', args, { cwd: alfa(), stdio: 'ignore' })

async function abrir(): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  abiertas.push(app)
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible()
  return { app, win }
}

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await writeFile(
    join(datos, 'config.json'),
    JSON.stringify({ version: 1, raiz, avanceSolo: { ...AJUSTE_AVANCE_INICIAL, aLaVez: 4 } }),
  )
  const filas = FRENTES.map(
    (f) => `| ${f} (\`modulos/${claveDe(f)}/estado.md\`) | sección | 7. Construcción | en curso |`,
  )
  const archivos: Record<string, string> = {
    '.proyecto.json': ficha,
    'docs/README.md': '# Docs\n\n**Framework:** 2099-01-01\n',
    'docs/estado.md': `# Estado del proyecto\n\n## Hito actual\n10 — Operación — en curso\n\n## Módulos\n| Frente | Tipo | Paso | Estado |\n|---|---|---|---|\n${filas.join('\n')}\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nSeguir.\n`,
    'docs/trabajo.md': '# Trabajo\n',
    'docs/10-operacion.md': '# Operación\n',
    ...Object.fromEntries(
      FRENTES.map((f) => [
        `docs/modulos/${claveDe(f)}/estado.md`,
        `# Estado del módulo: ${f}\n\n**Toca:** \`src/${claveDe(f)}/\`\n\n## Ruta\n- [ ] Lo que sigue (chico)\n`,
      ]),
    ),
  }
  for (const [ruta, texto] of Object.entries(archivos)) {
    await mkdir(join(alfa(), ruta, '..'), { recursive: true })
    await writeFile(join(alfa(), ruta), texto)
  }
  await mkdir(join(raiz, 'Beta'), { recursive: true })
  await writeFile(join(raiz, 'Beta', '.proyecto.json'), ficha)
  git('init', '-q', '-b', 'dev')
  git('config', 'user.email', 'prueba@ejemplo.com')
  git('config', 'user.name', 'Prueba')
  git('add', '-A')
  git('commit', '-qm', 'primero')
})

test.afterEach(async () => {
  // Con una IA trabajando, cerrar pregunta: se cierra igual.
  for (const a of abiertas)
    await a
      .firstWindow()
      .then((v) =>
        v.evaluate(() => void (window as unknown as { iridium: ApiIridium }).iridium.cerrarIgual()),
      )
      .catch(() => {})
  await Promise.all(abiertas.map((a) => a.close().catch(() => {})))
  abiertas = []
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

const empezar = async (win: Page, frente: string) => {
  const r = await win.evaluate(
    ([ruta, f]) =>
      (window as unknown as { iridium: ApiIridium }).iridium.empezarParalelo(ruta as string, f as string),
    [alfa(), claveDe(frente)],
  )
  expect(r.tipo === 'error' ? r.mensaje : r.tipo).toBe('ok')
}
const seguir = (win: Page, ruta: string) =>
  win.evaluate(
    (r) => void (window as unknown as { iridium: ApiIridium }).iridium.seguir(r, { texto: 'Hola' }),
    ruta,
  )
const boton = (win: Page) => win.locator('.trabajando-barra > button')

test('el total, la lista con su proyecto y un clic que abre ese chat', async () => {
  test.setTimeout(150_000)
  const { win } = await abrir()
  await expect(boton(win)).toHaveCount(0)
  for (const f of FRENTES) await empezar(win, f)
  await seguir(win, alfa())
  await seguir(win, join(raiz, 'Beta'))
  await expect(boton(win)).toHaveText(/^6 6 IA trabajando en 2 proyectos$/, { timeout: 20_000 })
  await boton(win).focus()
  await win.keyboard.press('Enter')
  const menu = win.locator('.trabajando-barra').getByRole('menu')
  await expect(menu.locator('.titulo-menu')).toHaveText(['Trabajando6'])
  await expect(menu.locator('.meta')).toHaveText([...Array(5).fill('Alfa'), 'Beta'])
  await expect(menu.locator('.titulo-fila').first()).toHaveText('Director')
  for (const f of FRENTES) await expect(menu.getByRole('menuitem', { name: f })).toBeVisible()
  // Cada una dice lo mismo que su chat, no un «Trabajando» para todas.
  await expect(menu.locator('.detalle', { hasText: 'Editando la documentación' }).first()).toBeVisible({
    timeout: 20_000,
  })
  await win.screenshot({ path: 'test-results/t373-lista.png' })
  const caja = await menu.boundingBox()
  expect(caja && caja.y >= 0 && caja.x >= 0 && caja.y + caja.height <= 900).toBe(true)
  await win.keyboard.press('ArrowDown')
  await win.keyboard.press('Escape')
  await expect(menu).toHaveCount(0)
  await expect(boton(win)).toBeFocused()

  await boton(win).click()
  await menu.getByRole('menuitem', { name: 'Misiones y encargos' }).click()
  const pestanas = win.getByRole('tablist', { name: 'Con quién hablas' })
  await expect(pestanas.getByRole('tab', { name: /^Misiones y encargos, / })).toHaveAttribute(
    'aria-selected',
    'true',
  )
  await boton(win).click()
  await menu.getByRole('menuitem', { name: 'Director' }).first().click()
  await expect(pestanas.getByRole('tab', { name: /^Director, / })).toHaveAttribute('aria-selected', 'true')
  // Con la última que termina, el ícono se va solo.
  await expect(boton(win)).toHaveCount(0, { timeout: 90_000 })
})

test('con la lista abierta, cada renglón cambia solo y dice lo mismo que su chat', async () => {
  const { win } = await abrir()
  await win.locator('.tarjeta', { hasText: 'Beta' }).click()
  await seguir(win, join(raiz, 'Beta'))
  await boton(win).click({ timeout: 20_000 })
  // Se leen los dos en el mismo instante, hasta que termina.
  const vistos = await win.evaluate(async () => {
    const pares: [string, string][] = []
    const fin = Date.now() + 40_000
    while (Date.now() < fin) {
      const lista = document.querySelector('.trabajando-barra .detalle')?.textContent
      if (!lista) break
      const chat = [...document.querySelectorAll('[data-demo="trabajando"]')].at(-1)?.textContent?.trim()
      if (chat) pares.push([lista, chat])
      await new Promise((r) => setTimeout(r, 50))
    }
    return pares
  })
  expect(vistos.filter(([lista, chat]) => !chat.startsWith(lista))).toEqual([])
  expect(new Set(vistos.map(([lista]) => lista)).size).toBeGreaterThan(1)
})
