// D-083 con la app abierta y el motor falso: las carpetas de Ideas y Skills de antes, en la carpeta de Iridium que se
// usaba antes de D-087, se siguen usando y el inicio ofrece Mover; Mover (con la confirmación reemplazada) las lleva a la carpeta Iridium con
// sus enlaces y su conversación. Con D-087 la carpeta de Iridium es `.iridium`, dentro de la carpeta de proyectos: al
// cambiar de carpeta de proyectos, Iridium ofrece traerla.
import { mkdir, mkdtemp, readdir, readFile, readlink, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

let base: string
let raiz: string
let anterior: string
let claude: string
let datos: string
let abierta: ElectronApplication | null = null

async function archivo(ruta: string, texto: string) {
  await mkdir(join(ruta, '..'), { recursive: true })
  await writeFile(ruta, texto)
}
const ficha = JSON.stringify({
  version: 1,
  descripcion: 'Un proyecto',
  estado: 'en-desarrollo',
  etiquetas: [],
  icono: null,
  archivado: false,
  reemplazadoPor: null,
})

async function abrir(): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_CLAUDE: claude,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_FALSO_PASO_MS: '60',
    IRIDIUM_REVISION: 'no',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  abierta = app
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return { app, win }
}

const leerConfig = async () => JSON.parse(await readFile(join(datos, 'config.json'), 'utf8'))

test.beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-e2e-d083-'))
  raiz = join(base, 'Proyectos')
  anterior = join(base, 'Documentos', 'Iridium')
  claude = join(base, '.claude')
  datos = join(base, 'datos')
  await archivo(join(raiz, 'Alfa', '.proyecto.json'), ficha)
  // Las de antes, como las dejaba D-083, con su git y una skill propia enlazada.
  await archivo(join(anterior, 'Ideas', 'CLAUDE.md'), '# Ideas\n')
  await archivo(
    join(anterior, 'Ideas', 'ideas.md'),
    '# Ideas\n\n## Sueltas\n\n### Una idea vieja — 2026-10-01\nQué es.\n',
  )
  await archivo(
    join(anterior, 'Ideas', 'sueltas.md'),
    '# Ideas sueltas\n\n## T-1 — Una idea vieja\nEstado: nueva · Idea: usuario · Fecha: 2026-10-01\n',
  )
  await archivo(join(anterior, 'Ideas', '.git', 'HEAD'), 'ref: refs/heads/main\n')
  await archivo(join(anterior, 'Skills', 'CLAUDE.md'), '# Skills\n')
  await archivo(
    join(anterior, 'Skills', 'skills', 'guia', 'SKILL.md'),
    '---\nname: guia\ndescription: Una.\n---\n',
  )
  await mkdir(join(claude, 'skills'), { recursive: true })
  await symlink(join(anterior, 'Skills', 'skills', 'guia'), join(claude, 'skills', 'guia'), 'junction')
  await mkdir(datos, { recursive: true })
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz, carpetaIridium: anterior }))
})

test.afterEach(async () => {
  await cerrarAbiertas()
  try {
    abierta?.process().kill()
  } catch {
    // Ya estaba cerrada.
  }
  abierta = null
  await rm(base, { recursive: true, force: true, maxRetries: 5 })
})

test('las de antes se siguen usando; Mover las lleva a .iridium con su enlace y su conversación', async () => {
  const { app, win } = await abrir()
  const grilla = win.getByRole('region', { name: 'Proyectos' })
  await expect(grilla.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible()
  // No salen en la grilla: siguen funcionando como Ideas y Skills.
  await expect(grilla.locator('.tarjeta')).toHaveCount(1)
  const aviso = grilla.locator('.recuadro.mudar')
  await expect(aviso).toContainText('Ideas y Skills siguen donde estaban antes')
  await expect(aviso).toContainText(join(raiz, '.iridium'))
  await win.keyboard.press('Control+3')
  await expect(win.getByRole('region', { name: 'Ideas' }).locator('.idp-item')).toContainText(
    'Una idea vieja',
  )
  // Una conversación en el chat general antes de mover.
  const chat = win.getByRole('complementary', { name: 'Chat general' })
  await chat.getByRole('textbox', { name: 'Mensaje para la IA' }).fill('Hola')
  await chat.getByRole('textbox', { name: 'Mensaje para la IA' }).press('Enter')
  await expect(chat.locator('.hilo')).toContainText('Listo: dejé el estado al día.')
  await win.keyboard.press('Control+1')
  await win.screenshot({ path: 'test-results/d083-aviso.png' })

  // Cancelar no cambia nada.
  await app.evaluate(({ dialog }) => {
    dialog.showMessageBox = (async () => ({ response: 1, checkboxChecked: false })) as never
  })
  await aviso.getByRole('button', { name: 'Mover' }).click()
  await expect(aviso.getByRole('button', { name: 'Mover' })).toBeEnabled()
  // En `.iridium` está solo la Biblioteca, que no había dónde buscar (D-429).
  expect((await readdir(raiz)).sort()).toEqual(['.iridium', 'Alfa'])
  await expect.poll(() => readdir(join(raiz, '.iridium'))).toEqual(['Biblioteca'])
  expect((await readdir(anterior)).sort()).toEqual(['Ideas', 'Skills'])

  await app.evaluate(({ dialog }) => {
    dialog.showMessageBox = (async () => ({ response: 0, checkboxChecked: false })) as never
  })
  await aviso.getByRole('button', { name: 'Mover' }).click()
  await expect(grilla.locator('.recuadro.mudar')).toContainText('Listo: se movieron a la carpeta de Iridium.')
  await win.screenshot({ path: 'test-results/d083-movidas.png' })
  expect((await readdir(raiz)).sort()).toEqual(['.iridium', 'Alfa'])
  expect(await readdir(anterior)).toEqual([])
  const iridium = join(raiz, '.iridium')
  expect((await readdir(join(iridium, 'Ideas'))).sort()).toEqual([
    '.git',
    'AGENTS.md',
    // Se crea al abrir Ideas (EN-I3) y va con la carpeta.
    'enlaces.json',
    'ideas.md',
    'sueltas.md',
  ])
  expect(await readlink(join(claude, 'skills', 'guia'))).toMatch(
    /\.iridium[\\/]Skills[\\/]skills[\\/]guia[\\/]?$/,
  )

  // Ideas sigue, con la misma conversación.
  await win.keyboard.press('Control+3')
  await expect(win.getByRole('region', { name: 'Ideas' }).locator('.idp-item')).toContainText(
    'Una idea vieja',
  )
  await expect(chat.locator('.hilo')).toContainText('Hola')
  // Skills reconoce la propia en su lugar nuevo.
  await win.keyboard.press('Control+2')
  const skills = win.getByRole('navigation', { name: 'Skills' })
  await expect(skills.getByRole('button', { name: /Propias\s*1/ })).toBeVisible()
  await skills.getByTitle('guia', { exact: true }).click()
  const detalle = win.getByRole('region', { name: 'La skill guia' })
  await expect(detalle.getByText('Propia · enlace a la carpeta Skills')).toBeVisible()
  await app.close()

  // Al volver a abrir, no hay nada para mover.
  const otra = await abrir()
  await expect(otra.win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible()
  await expect(otra.win.locator('.recuadro.mudar')).toHaveCount(0)
  await otra.app.close()
})

test('D-087: sin las de antes crea .iridium; con otra carpeta de proyectos, ofrece traerla', async () => {
  await rm(anterior, { recursive: true })
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  const { app, win } = await abrir()
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible()
  // Sin las de antes, Iridium crea las suyas en .iridium, y la grilla no la muestra.
  const primera = join(raiz, '.iridium')
  await expect.poll(async () => (await readdir(primera)).sort()).toEqual(['Biblioteca', 'Ideas', 'Skills'])
  await writeFile(join(primera, 'Biblioteca', 'juegos', 'mapas.md'), '# Mis mapas\n')
  await expect(win.locator('.tarjeta')).toHaveCount(1)
  await writeFile(join(primera, 'Ideas', 'nota.md'), 'mía\n')

  await win.keyboard.press('Control+,')
  await win.getByRole('dialog').getByRole('button', { name: 'Proyectos' }).click()
  const fila = win.getByRole('dialog', { name: 'Proyectos' }).locator('.carpeta-iridium')
  await expect(fila).toContainText('Carpeta de Iridium')
  await expect(fila.locator('.fija')).toHaveText(primera)
  await expect(fila.getByRole('button')).toHaveCount(0)
  await win.screenshot({ path: 'test-results/d087-ajustes.png' })

  // Otra carpeta de proyectos: su .iridium no está; Iridium ofrece traer la de la anterior.
  const otra = join(base, 'Otros')
  await archivo(join(otra, 'Beta', '.proyecto.json'), ficha)
  await app.evaluate(({ dialog }, ruta) => {
    dialog.showOpenDialog = (async () => ({ canceled: false, filePaths: [ruta] })) as never
  }, otra)
  await win
    .getByRole('dialog', { name: 'Proyectos' })
    .locator('.carpeta-proyectos')
    .getByRole('button', { name: 'Cambiar…' })
    .click()
  await expect(fila.locator('.fija')).toHaveText(join(otra, '.iridium'))
  expect((await leerConfig()).carpetaIridium).toBe(primera)
  await win.getByRole('dialog').getByRole('button', { name: 'Cerrar' }).click()
  const aviso = win.getByRole('region', { name: 'Proyectos' }).locator('.recuadro.mudar')
  await expect(aviso).toContainText('Ideas, Skills y Biblioteca siguen donde estaban antes')
  await app.evaluate(({ dialog }) => {
    dialog.showMessageBox = (async () => ({ response: 0, checkboxChecked: false })) as never
  })
  await aviso.getByRole('button', { name: 'Mover' }).click()
  await expect(win.locator('.recuadro.mudar')).toContainText('Listo: se movieron a la carpeta de Iridium.')
  expect(await readFile(join(otra, '.iridium', 'Ideas', 'nota.md'), 'utf8')).toBe('mía\n')
  // La Biblioteca va con ellas, con lo editado y sus versiones (D-429).
  const mudada = join(otra, '.iridium', 'Biblioteca')
  expect(await readFile(join(mudada, 'juegos', 'mapas.md'), 'utf8')).toBe('# Mis mapas\n')
  expect(await readdir(join(mudada, '.iridium', 'versiones', 'juegos', 'mapas.md'))).toHaveLength(2)
  expect(await readdir(primera)).toEqual([])
  expect(await app.evaluate(() => process.env.IRIDIUM_CARPETA_BIBLIOTECA)).toBe(mudada)
  await app.close()
})
