// T-376 con la app abierta y el motor falso (frente Biblioteca): la biblioteca como wiki. Un enlace del texto abre la otra
// entrada en el mismo lugar, el botón con su nombre vuelve a la anterior, y al pie dice cuáles la nombran.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, _electron as electron, expect, test } from '@playwright/test'
import { armarCarpetaClaude } from '../muestras/carpeta-claude'

let base: string
let app: ElectronApplication | null = null

const ficha = JSON.stringify({
  version: 1,
  descripcion: 'Un proyecto',
  estado: 'en-desarrollo',
  etiquetas: [],
})
const entrada = (titulo: string, clase: string, cuerpo: string) =>
  `# ${titulo}\n\n**Clase:** ${clase}\n**Para:** juego · escritorio\n**Se aplica:** siempre.\n**Fuente:** propia (D-1)\n` +
  `**Revisada:** 2026-12-27\n\n${cuerpo}\n\n## Dónde buscar más\n- Algo: https://ejemplo.com\n`

test.beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-e2e-wiki-'))
  const iridium = join(base, 'PROYECTOS', '.iridium')
  await armarCarpetaClaude(join(base, '.claude'), join(iridium, 'Skills'), join(base, 'afuera'))
  const archivos: Record<string, string> = {
    'PROYECTOS/.iridium/Skills/.proyecto.json': ficha,
    'PROYECTOS/Alfa/.proyecto.json': ficha,
    'datos/config.json': JSON.stringify({ version: 1, raiz: join(base, 'PROYECTOS') }),
    'biblioteca/SKILL.md':
      '# B\n\n- `juegos/mundos.md`: a.\n- `juegos/mapas.md`: b.\n- `juegos/relieve.md`: c.\n',
    'biblioteca/juegos/mundos.md': entrada(
      'Cómo se hacen los mundos',
      'tema',
      'Las partes: [los mapas y sus recorridos](juegos/mapas.md) y [el agua](juegos/agua.md).',
    ),
    'biblioteca/juegos/mapas.md': entrada('Mapas y niveles', 'guía', 'El suelo sale de `juegos/relieve.md`.'),
    'biblioteca/juegos/relieve.md': entrada('El relieve', 'guía', 'Montañas.'),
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

test('seguir enlaces entre entradas, volver paso a paso y ver quién la nombra', async () => {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: join(base, 'datos'),
    IRIDIUM_CLAUDE: join(base, '.claude'),
    IRIDIUM_BIBLIOTECA: join(base, 'biblioteca'),
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  app = await electron.launch({ args: ['.'], env })
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  await expect(win.getByText('Alfa').first()).toBeVisible()
  await win.keyboard.press('Control+4')
  await win.locator('.bi-fila', { hasText: 'Cómo se hacen los mundos' }).click()

  const mundos = win.getByRole('region', { name: 'La entrada Cómo se hacen los mundos' })
  // El enlace roto queda como texto, y la entrada dice qué está mal.
  await expect(mundos.getByRole('link', { name: 'el agua' })).toHaveCount(0)
  const roto = mundos.locator('.bi-texto a:not([href])')
  await expect(roto).toHaveText('el agua')
  await expect(roto).toHaveCSS('text-decoration-line', 'none')
  await expect(mundos.getByText(/enlaza a `juegos\/agua.md`, que no existe/)).toBeVisible()
  await mundos.getByRole('link', { name: 'los mapas y sus recorridos' }).click()

  const mapas = win.getByRole('region', { name: 'La entrada Mapas y niveles' })
  await expect(mapas.getByRole('navigation', { name: 'Entradas que la nombran' })).toContainText(
    'Cómo se hacen los mundos',
  )
  await win.screenshot({ path: 'test-results/t376-entrada.png' })
  // La ruta entre comillas invertidas se ve con el título de la entrada. Con el teclado.
  await mapas.getByRole('link', { name: 'El relieve' }).focus()
  await win.keyboard.press('Enter')
  const relieve = win.getByRole('region', { name: 'La entrada El relieve' })
  await expect(relieve.getByRole('button', { name: 'Mapas y niveles' }).first()).toBeFocused()

  // Escape vuelve a la anterior, el botón a la de antes, y ‹ Biblioteca a la lista con el foco donde se entró.
  await win.keyboard.press('Escape')
  await expect(mapas).toBeVisible()
  await mapas.locator('.bi-anterior').click()
  await expect(mundos).toBeVisible()
  await expect(mundos.locator('.bi-anterior')).toHaveCount(0)
  await mundos.getByRole('link', { name: 'los mapas y sus recorridos' }).click()
  await mapas.getByRole('button', { name: 'Biblioteca', exact: true }).click()
  await expect(win.locator('.bi-fila', { hasText: 'Cómo se hacen los mundos' })).toBeFocused()
  await app.close()
})
