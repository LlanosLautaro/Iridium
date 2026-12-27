// PL-I4 con la app abierta y el motor falso (frente Biblioteca, D-236; ux-biblioteca.md › BI-1 y BI-2): el ícono
// Biblioteca y Ctrl+4, la lista por áreas con su número, el buscador, «para revisar» y «mal escrita», una entrada
// abierta con sus datos, el enlace al navegador, el chat de Skills «Sobre la entrada …» y ‹ Biblioteca; sin la
// biblioteca, el aviso con Reintentar.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, _electron as electron, expect, type Page, test } from '@playwright/test'
import { armarCarpetaClaude } from '../muestras/carpeta-claude'

let base: string
let raiz: string
let datos: string
let biblioteca: string
let abierta: ElectronApplication | null = null

const ficha = JSON.stringify({
  version: 1,
  descripcion: 'Un proyecto',
  estado: 'en-desarrollo',
  etiquetas: [],
  icono: null,
  archivado: false,
  reemplazadoPor: null,
})

async function escribir(carpeta: string, archivos: Record<string, string>) {
  for (const [ruta, texto] of Object.entries(archivos)) {
    await mkdir(join(carpeta, ruta, '..'), { recursive: true })
    await writeFile(join(carpeta, ruta), texto)
  }
}

const datosDe = (clase: string, para: string, aplica: string, fuente: string, revisada: string) =>
  `**Clase:** ${clase}\n**Para:** ${para}\n**Se aplica:** ${aplica}\n**Fuente:** ${fuente}\n**Revisada:** ${revisada}\n`

const BIBLIOTECA = {
  'SKILL.md':
    '# Biblioteca\n\n- `recetas/alfa.md`: algo.\n- `recetas/beta.md`: algo.\n- `diseno/gamma.md`: algo.\n- `fuentes/delta.md`: algo.\n',
  'recetas/alfa.md': `# Las pruebas de Alfa\n\n${datosDe('receta', 'todos · escritorio (Electron), página', 'al armar las pruebas.', 'propia (D-1)', '2026-11-27')}\nLas pruebas no se ven.\n\n## Cómo se prueba\nSe corren.\n\n## Dónde buscar más\n- Playwright: https://playwright.dev/docs/intro\n`,
  'recetas/beta.md': `# Beta se actualiza sola\n\n${datosDe('receta', 'app · escritorio', 'solo cuando el usuario la pide.', 'propia (D-2)', '2026-11-27')}\nTexto.\n\n## Cómo se prueba\nSe instala.\n\n## Dónde buscar más\n- Electron: https://www.electronjs.org/docs/latest\n`,
  'diseno/gamma.md': `# Repaso de Gamma\n\n${datosDe('guía', 'app, herramienta · escritorio', 'antes de mostrar una maqueta.', 'las guías de Ejemplo (https://ejemplo.com/guias), licencia MIT (https://opensource.org/license/mit)', '2024-10-14')}\nTexto.\n\n## Dónde buscar más\n- Ejemplo: https://ejemplo.com\n`,
  // Mal escrita: sin sus datos.
  'fuentes/delta.md': '# Dónde busca Delta\n\nSin datos.\n',
}

async function abrir(extra: Record<string, string> = {}): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_CLAUDE: join(base, '.claude'),
    IRIDIUM_BIBLIOTECA: biblioteca,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_FALSO_PASO_MS: '60',
    IRIDIUM_REVISION: 'no',
    ...extra,
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  abierta = app
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return { app, win }
}

test.beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-e2e-biblioteca-'))
  raiz = join(base, 'PROYECTOS')
  datos = join(base, 'datos')
  biblioteca = join(base, 'biblioteca')
  const iridium = join(raiz, '.iridium')
  await armarCarpetaClaude(join(base, '.claude'), join(iridium, 'Skills'), join(base, 'afuera'))
  await escribir(join(iridium, 'Skills'), { '.proyecto.json': ficha, 'CLAUDE.md': '# Skills\n' })
  await escribir(join(raiz, 'Alfa'), { '.proyecto.json': ficha })
  await escribir(biblioteca, BIBLIOTECA)
  await mkdir(datos, { recursive: true })
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
})

test.afterEach(async () => {
  try {
    abierta?.process().kill()
  } catch {
    // Ya estaba cerrada.
  }
  abierta = null
  await rm(base, { recursive: true, force: true, maxRetries: 5 })
})

test('Ctrl+4: la lista por áreas, el buscador y una entrada abierta con el chat (BI-1, BI-2)', async () => {
  const { app, win } = await abrir()
  await expect(win.getByText('Alfa').first()).toBeVisible()
  // El ícono en la barra, después de Ideas, con su atajo.
  const barra = win.getByRole('navigation', { name: 'Secciones' })
  await expect(barra.getByRole('button', { name: /Biblioteca/ })).toHaveAttribute('title', /Ctrl\+4/)
  await win.keyboard.press('Control+4')

  const vista = win.getByRole('region', { name: 'Biblioteca' })
  await expect(vista.getByRole('heading', { name: /Biblioteca/ })).toContainText('4')
  // Las áreas con entradas, con su número; Desarrollo y Juegos, vacías, no aparecen.
  const areas = vista.getByRole('group', { name: 'Filtrar por área' }).getByRole('button')
  await expect(areas).toHaveText([/Todas\s*4/, /Recetas\s*2/, /Diseño\s*1/, /Dónde buscar\s*1/])
  const filas = vista.locator('.bi-fila')
  await expect(filas).toHaveCount(4)
  await expect(filas.nth(0)).toContainText('receta · todos · escritorio, página · revisada el 27 nov')
  await expect(filas.nth(1)).toContainText('solo a pedido')
  await expect(filas.filter({ hasText: 'Repaso de Gamma' })).toContainText('para revisar')
  await expect(filas.filter({ hasText: 'Dónde busca Delta' })).toContainText('mal escrita')
  await win.screenshot({ path: 'test-results/pl4-biblioteca.png' })

  // El área y el buscador.
  await areas.filter({ hasText: 'Recetas' }).click()
  await expect(filas).toHaveCount(2)
  const buscar = vista.getByRole('searchbox', { name: 'Buscar en la biblioteca' })
  await buscar.fill('a pedido')
  await expect(filas).toHaveText([/Beta se actualiza sola/])
  await buscar.fill('nada de esto')
  await expect(vista.getByText('Nada con "nada de esto" en la biblioteca.')).toBeVisible()
  await buscar.press('Escape')
  await areas.filter({ hasText: 'Todas' }).click()

  // Una entrada abierta: sus datos en una línea, el texto sin los datos de arriba y el chat «Sobre la entrada …».
  await filas.filter({ hasText: 'Repaso de Gamma' }).click()
  const entrada = win.getByRole('region', { name: 'La entrada Repaso de Gamma' })
  await expect(entrada.locator('.bi-datos')).toContainText('Guía')
  await expect(entrada.locator('.bi-datos')).toContainText('Para app, herramienta · escritorio')
  await expect(entrada.locator('.bi-datos')).toContainText('Revisada el 14 oct 2024')
  await expect(entrada.locator('.bi-datos')).toContainText('para revisar')
  await expect(entrada.getByText('**Clase:**')).toHaveCount(0)
  await expect(entrada.getByRole('heading', { name: 'Dónde buscar más' })).toBeVisible()
  const chat = win.getByRole('complementary', { name: 'Chat de Skills' })
  await expect(chat.locator('.sobre-skill')).toContainText('Sobre la entrada Repaso de Gamma')
  await win.screenshot({ path: 'test-results/pl4-entrada.png' })

  // Los enlaces abren el navegador (con IRIDIUM_NAVEGADOR=falso, se anotan).
  await entrada.getByRole('link', { name: 'https://ejemplo.com' }).click()
  await entrada.locator('.bi-datos a').click()
  await expect
    .poll(() => app.evaluate(() => (globalThis as { enlacesAfuera?: string[] }).enlacesAfuera ?? []))
    .toEqual([expect.stringMatching(/^https:\/\/ejemplo\.com\/?$/), 'https://ejemplo.com/guias'])

  // El mensaje sale «Sobre la entrada «…»: …».
  await win.getByLabel('Mensaje para la IA').fill('¿Sigue valiendo?')
  await win.keyboard.press('Enter')
  await expect(
    chat.locator('.mensaje-yo', { hasText: 'Sobre la entrada «Repaso de Gamma»: ¿Sigue valiendo?' }),
  ).toBeVisible()
  await expect(chat.getByText('Listo: dejé el estado al día.')).toBeVisible()

  // Una mal escrita dice qué falló.
  await entrada.getByRole('button', { name: 'Biblioteca' }).click()
  await filas.filter({ hasText: 'Dónde busca Delta' }).click()
  const mal = win.getByRole('region', { name: 'La entrada Dónde busca Delta' })
  await expect(mal.getByText('Esta entrada está mal escrita')).toBeVisible()
  await expect(mal.getByText(/faltan sus datos de arriba/)).toBeVisible()

  // ‹ Biblioteca vuelve a la lista, y el chat ya no es sobre una entrada.
  await mal.getByRole('button', { name: 'Biblioteca' }).click()
  await expect(filas).toHaveCount(4)
  await expect(chat.locator('.sobre-skill')).toHaveCount(0)
  await app.close()
})

test('sin la biblioteca: el aviso y Reintentar', async () => {
  await rm(biblioteca, { recursive: true, force: true })
  const { app, win } = await abrir()
  await expect(win.getByText('Alfa').first()).toBeVisible()
  await win.keyboard.press('Control+4')
  await expect(win.getByText('No se encontró la biblioteca de Iridium')).toBeVisible()
  await escribir(biblioteca, BIBLIOTECA)
  await win.getByRole('button', { name: 'Reintentar' }).click()
  await expect(win.locator('.bi-fila')).toHaveCount(4)
  await app.close()
})

// Paso 8 (calidad): la vista entera con el teclado y lo que oye el lector de pantalla.
test('con el teclado: buscar, abrir con Enter, Escape vuelve a la misma fila; el lector oye cuántas quedan', async () => {
  const { app, win } = await abrir()
  await expect(win.getByText('Alfa').first()).toBeVisible()
  await win.keyboard.press('Control+4')
  const vista = win.getByRole('region', { name: 'Biblioteca' })
  const buscar = vista.getByRole('searchbox', { name: 'Buscar en la biblioteca' })
  await buscar.focus()
  await win.keyboard.type('receta')
  const estado = vista.getByRole('status')
  await expect(estado).toHaveText('2 entradas')
  // Cada palabra por su lado, y solo si empieza otra (T-379): «eta» está en «receta» y en «Beta», pero en el medio.
  await win.keyboard.type(' sola')
  await expect(estado).toHaveText('1 entrada')
  await win.keyboard.type(' eta')
  await expect(estado).toHaveText('0 entradas')
  await expect(vista.getByText('Nada con "receta sola eta" en la biblioteca.')).toBeVisible()
  await win.keyboard.press('Escape')
  await expect(buscar).toHaveValue('')
  await expect(estado).toHaveText('')

  // Una fila se abre con Enter; el foco pasa a ‹ Biblioteca y el título de la entrada es el h1.
  const fila = vista.locator('.bi-fila', { hasText: 'Beta se actualiza sola' })
  await fila.focus()
  await win.keyboard.press('Enter')
  const entrada = win.getByRole('region', { name: 'La entrada Beta se actualiza sola' })
  await expect(entrada.getByRole('heading', { level: 1 })).toHaveText('Beta se actualiza sola')
  await expect(entrada.getByRole('button', { name: 'Biblioteca' })).toBeFocused()
  // Tab llega a los enlaces del texto, que se abren con Enter (una sola vez).
  const enlace = entrada.getByRole('link', { name: 'https://www.electronjs.org/docs/latest' })
  await enlace.focus()
  await win.keyboard.press('Enter')
  await expect
    .poll(() => app.evaluate(() => (globalThis as { enlacesAfuera?: string[] }).enlacesAfuera ?? []))
    .toEqual(['https://www.electronjs.org/docs/latest'])

  // Escape escribiendo en el chat no cierra la entrada.
  const mensaje = win.getByLabel('Mensaje para la IA')
  await mensaje.focus()
  await win.keyboard.press('Escape')
  await expect(entrada).toBeVisible()

  // Escape en la entrada vuelve a la lista con el foco en la misma fila.
  await entrada.getByRole('button', { name: 'Biblioteca' }).focus()
  await win.keyboard.press('Escape')
  await expect(vista.locator('.bi-fila')).toHaveCount(4)
  await expect(fila).toBeFocused()
  await win.screenshot({ path: 'test-results/pl4-calidad-teclado.png' })
  await app.close()
})

test('una biblioteca sin entradas lo dice, sin buscador ni filtros', async () => {
  await rm(biblioteca, { recursive: true, force: true })
  await escribir(biblioteca, { 'SKILL.md': '# Biblioteca\n' })
  const { app, win } = await abrir()
  await expect(win.getByText('Alfa').first()).toBeVisible()
  await win.keyboard.press('Control+4')
  const vista = win.getByRole('region', { name: 'Biblioteca' })
  await expect(vista.getByRole('heading', { name: /Biblioteca/ })).toContainText('0')
  await expect(vista.getByText(/La biblioteca todavía no tiene entradas/)).toBeVisible()
  await expect(vista.getByRole('searchbox')).toHaveCount(0)
  await expect(vista.getByRole('group', { name: 'Filtrar por área' })).toHaveCount(0)
  await win.screenshot({ path: 'test-results/pl4-calidad-vacia.png' })
  await app.close()
})
