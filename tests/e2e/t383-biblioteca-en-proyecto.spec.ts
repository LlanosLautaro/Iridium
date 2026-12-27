// T-383 con la app abierta y el motor falso (frente Biblioteca, R-241): la Biblioteca en la barra de un proyecto, justo
// encima de Ajustes. Se abre en el lugar de la sección con la conversación del proyecto al lado, «Citar» deja la entrada
// ahí sin enviar, y al volver se ve la entrada en la que se estaba. En la ventana más baja, la barra entra entera.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, _electron as electron, expect, type Page, test } from '@playwright/test'
import { armarCarpetaClaude } from '../muestras/carpeta-claude'

let base: string
let app: ElectronApplication | null = null

const ficha = JSON.stringify({
  version: 1,
  descripcion: 'Un proyecto',
  estado: 'en-desarrollo',
  etiquetas: [],
})
const estado =
  '# Estado del proyecto\n\n**Última actualización:** 2026-12-27\n\n## Hito actual\n7 — Construcción — en curso\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nSeguir.\n'
const entrada = (titulo: string, cuerpo: string) =>
  `# ${titulo}\n\n**Clase:** guía\n**Para:** juego · escritorio\n**Se aplica:** siempre.\n**Fuente:** propia (D-1)\n` +
  `**Revisada:** 2026-12-27\n\n${cuerpo}\n\n## Dónde buscar más\n- Algo: https://ejemplo.com\n`

test.beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-e2e-t383-'))
  const iridium = join(base, 'PROYECTOS', '.iridium')
  await armarCarpetaClaude(join(base, '.claude'), join(iridium, 'Skills'), join(base, 'afuera'))
  const archivos: Record<string, string> = {
    'PROYECTOS/.iridium/Skills/.proyecto.json': ficha,
    // Alfa tiene todo lo que puede llevar la barra: el framework, una skill propia y la app para ejecutar.
    'PROYECTOS/Alfa/.proyecto.json': ficha,
    'PROYECTOS/Alfa/docs/estado.md': estado,
    'PROYECTOS/Alfa/docs/scripts.md':
      '# Scripts\n\n## Abrir la app\nLa versión armada.\n**Ejecutar:** `dist/Alfa.exe`\n**Marca:** ejecutar · escritorio\n',
    'PROYECTOS/Alfa/.claude/skills/publicar-alfa/SKILL.md':
      '---\nname: publicar-alfa\ndescription: Publica Alfa.\n---\n\n# Publicar\n',
    // Beta, una carpeta simple.
    'PROYECTOS/Beta/.proyecto.json': ficha,
    'datos/config.json': JSON.stringify({ version: 1, raiz: join(base, 'PROYECTOS') }),
    'biblioteca/SKILL.md': '# B\n\n- `juegos/mundos.md`: a.\n- `juegos/mapas.md`: b.\n',
    'biblioteca/juegos/mundos.md': entrada('Los mundos', 'Las partes: [los mapas](juegos/mapas.md).'),
    'biblioteca/juegos/mapas.md': entrada('Mapas y niveles', 'Texto.\n\n'.repeat(80)),
  }
  for (const [ruta, texto] of Object.entries(archivos)) {
    await mkdir(join(base, ruta, '..'), { recursive: true })
    await writeFile(join(base, ruta), texto)
  }
})

test.afterEach(async () => {
  try {
    app?.process().kill()
  } catch {
    // Ya estaba cerrada.
  }
  app = null
  await rm(base, { recursive: true, force: true, maxRetries: 5 })
})

async function abrir(): Promise<Page> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: join(base, 'datos'),
    IRIDIUM_CLAUDE: join(base, '.claude'),
    IRIDIUM_BIBLIOTECA: join(base, 'biblioteca'),
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_FALSO_PASO_MS: '60',
    IRIDIUM_REVISION: 'no',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  app = await electron.launch({ args: ['.'], env })
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return win
}

const barraDe = (win: Page) => win.getByRole('navigation', { name: 'Secciones del proyecto' })
const nombres = (win: Page) =>
  barraDe(win)
    .getByRole('button')
    .evaluateAll((els) => els.map((e) => (e.getAttribute('aria-label') ?? '').split(',')[0]))

test('el ícono encima de Ajustes, la entrada con el chat del proyecto al lado, citarla y volver a ella', async () => {
  const win = await abrir()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  const barra = barraDe(win)
  await expect(barra.getByRole('button', { name: 'Ejecutar Alfa' })).toBeVisible()
  expect((await nombres(win)).slice(-3)).toEqual(['Ejecutar Alfa', 'Biblioteca', 'Ajustes'])
  const icono = barra.getByRole('button', { name: 'Biblioteca' })
  // Pegada a Ajustes, al fondo.
  const [caja, ajustes] = await Promise.all([
    icono.boundingBox(),
    barra.locator('.boton-ajustes').boundingBox(),
  ])
  expect((ajustes?.y ?? 0) - (caja?.y ?? 0) - (caja?.height ?? 0)).toBeLessThanOrEqual(4)
  expect(ajustes?.y ?? 0).toBeGreaterThan(800)

  await icono.click()
  await expect(icono).toHaveAttribute('aria-current', 'page')
  await expect(barra.locator('[aria-current="page"]')).toHaveCount(1)
  const chat = win.getByRole('complementary', { name: 'Conversación' })
  await expect(chat).toBeVisible()
  await expect(win.getByRole('complementary', { name: 'Chat de Skills' })).toHaveCount(0)
  await win.locator('.bi-fila', { hasText: 'Los mundos' }).click()
  await win
    .getByRole('region', { name: 'La entrada Los mundos' })
    .getByRole('link', { name: 'los mapas' })
    .click()
  const mapas = win.getByRole('region', { name: 'La entrada Mapas y niveles' })
  // Debajo del nombre del proyecto, el título es de segundo nivel (Playwright no lee `aria-level` en un h1).
  await expect(mapas.getByRole('heading', { name: 'Mapas y niveles' })).toHaveAttribute('aria-level', '2')

  // Citar: queda arriba del cuadro de este proyecto, sin enviar, y sale con lo que se escriba.
  await mapas.getByRole('button', { name: 'Citar la entrada en la conversación' }).click()
  await expect(chat.locator('.citado')).toContainText('Mapas y niveles')
  await expect(chat.locator('.mensaje-yo')).toHaveCount(0)
  await win.screenshot({ path: 'test-results/t383-entrada.png' })
  await win.getByLabel('Mensaje para la IA').fill('¿Sirve para Alfa?')
  await win.keyboard.press('Enter')
  await expect(chat.locator('.mensaje-yo', { hasText: '¿Sirve para Alfa?' })).toContainText('Mapas y niveles')
  // Con el turno a medias, cerrar la app pregunta antes.
  await expect(chat.getByText('Listo: dejé el estado al día.')).toBeVisible()

  // Otra sección y volver: la misma entrada, en el mismo lugar del texto.
  const cuerpo = mapas.locator('.bi-cuerpo')
  await cuerpo.evaluate((e) => {
    e.scrollTop = 500
  })
  await barra.getByRole('button', { name: 'Docs' }).click()
  await expect(mapas).toBeHidden()
  await expect(icono).not.toHaveAttribute('aria-current', 'page')
  await icono.click()
  await expect(mapas).toBeVisible()
  expect(await cuerpo.evaluate((e) => e.scrollTop)).toBe(500)

  // Lo de un proyecto no cambia lo del inicio, que sigue con su atajo y el chat de Skills.
  await win.keyboard.press('Control+4')
  await expect(win.locator('.bi-fila')).toHaveCount(2)
  await expect(win.getByRole('complementary', { name: 'Chat de Skills' })).toBeVisible()
  await win.locator('.bi-fila', { hasText: 'Los mundos' }).click()
  await expect(win.getByRole('button', { name: 'Citar la entrada en la conversación' })).toHaveCount(0)
  // Y al volver al proyecto, la suya.
  await win.locator('.barra-proyectos .proy', { hasText: 'Alfa' }).click()
  await expect(mapas).toBeVisible()
  await app?.close()
})

test('también en una carpeta simple; con la ventana en su alto mínimo entran todos los íconos', async () => {
  const win = await abrir()
  await win.locator('.tarjeta', { hasText: 'Beta' }).click()
  await expect.poll(() => nombres(win).then((n) => n.slice(-2))).toEqual(['Biblioteca', 'Ajustes'])

  await win.locator('.barra-proyectos').waitFor()
  await win.getByRole('button', { name: /^Inicio/ }).click()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await expect(barraDe(win).getByRole('button', { name: 'Skills del proyecto' })).toBeVisible()
  // El mínimo de la ventana (main/index.ts › MINIMO).
  await win.setViewportSize({ width: 1024, height: 640 })
  const cajas = await barraDe(win)
    .getByRole('button')
    .evaluateAll((els) => els.map((e) => e.getBoundingClientRect()).map((r) => ({ y: r.top, fin: r.bottom })))
  expect(cajas.length).toBeGreaterThanOrEqual(14)
  for (const [i, c] of cajas.entries()) {
    expect(c.fin - c.y).toBeGreaterThanOrEqual(24)
    expect(c.fin).toBeLessThanOrEqual(cajas[i + 1]?.y ?? 640)
  }
  await barraDe(win).getByRole('button', { name: 'Biblioteca' }).click()
  await expect(win.locator('.bi-fila')).toHaveCount(2)
  await win.screenshot({ path: 'test-results/t383-baja.png' })
  await app?.close()
})
