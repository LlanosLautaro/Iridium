// TP-I5 con la app abierta y el motor falso (T-154, D-403, D-406; maquetas `juego-frentes` y `juego-vacio`): crear un
// juego, sus frentes sin nada en lugar de los hitos, el Núcleo suelto y pasar una app a juego y de vuelta.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

const SALIDA = join(process.cwd(), 'tools', 'salida')
let raiz: string
let datos: string

async function escribir(relativa: string, texto: string) {
  await mkdir(join(raiz, relativa, '..'), { recursive: true })
  await writeFile(join(raiz, relativa), texto)
}
const ficha = (tipo?: string) =>
  JSON.stringify({ version: 1, descripcion: 'Una casa en la tormenta.', estado: 'en-desarrollo', tipo })
const HITOS =
  '## Hito actual\n4 — UX — en curso\n\n## Progreso de hitos\n| # | Hito | Estado | Documento |\n|---|---|---|---|\n| 4 | UX | en curso | `04-ux.md` |\n\n'
const PREGUNTA = '- **Q-9 — ¿Cómo se llama el juego?**\n  Tipo: consulta'
const estado = (o: { filas?: string; preguntas?: string } = {}) =>
  `# Estado\n\n**Última actualización:** 2026-12-24\n\n${HITOS}## Módulos\n| Frente | Estado |\n|---|---|\n${o.filas ?? ''}\n## Preguntas abiertas\n${o.preguntas ?? '(ninguna)'}\n\n## Próximo paso\nSeguir.\n`
const frente = (nombre: string, ruta: string) =>
  `# Estado del módulo: ${nombre}\n\n**Última actualización:** 2026-12-24\n**Toca:** nada fuera de su carpeta\n\n## Ruta\n${ruta}\n\n## Próximo paso\nSeguir.\n`

async function abrir(): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_VSCODE: 'falso',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return { app, win }
}
const irAFrentes = (win: Page) =>
  win
    .getByRole('navigation', { name: 'Secciones del proyecto' })
    .getByRole('button', { name: 'Frentes' })
    .click()

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-tp5-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-tp5-datos-'))
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  await escribir('Alfa/.proyecto.json', ficha('juego'))
  await escribir('Alfa/docs/README.md', '# Docs\n\n**Framework:** 2026-12-24\n')
  await escribir(
    'Alfa/docs/estado.md',
    estado({
      filas:
        '| Clima (`modulos/clima/estado.md`) | en curso |\n| Sonido (`modulos/sonido/estado.md`) | hecho |\n| Luz (`modulos/luz/estado.md`) | hecho |\n| Pantallas | pendiente |\n',
    }),
  )
  await escribir(
    'Alfa/docs/modulos/clima/estado.md',
    frente('Clima', '- [x] Niebla que tapa la casa\n- [ ] Tres lluvias para comparar (mediano, sola)'),
  )
  await escribir(
    'Alfa/docs/modulos/sonido/estado.md',
    frente('Sonido', '- [x] Pisadas en madera\n- [ ] Tres músicas para la noche (chico, sola)'),
  )
  await escribir('Alfa/docs/modulos/luz/estado.md', frente('Luz', '- [x] La linterna'))
})

test.afterEach(async () => {
  await cerrarAbiertas()
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

test('un juego recién creado dice que no hay frentes y cómo aparecen', async () => {
  const { app, win } = await abrir()
  await win.getByRole('button', { name: 'Nuevo proyecto' }).click()
  const cuadro = win.getByRole('dialog', { name: 'Nuevo proyecto' })
  await cuadro.getByRole('textbox', { name: 'Nombre' }).fill('Beta')
  const juego = cuadro.getByRole('radio', { name: 'Juego', exact: true })
  await juego.check()
  await expect(juego).toHaveAccessibleDescription('Mapa, historia, sonido: por frentes que avanzan a la vez.')
  await cuadro.getByRole('button', { name: 'Crear' }).click()
  await expect(cuadro).toHaveCount(0)
  await irAFrentes(win)
  const vista = win.locator('[data-seccion="mapa"]')
  await expect(vista).toContainText('Todavía no hay frentes')
  await expect(vista).not.toContainText(/hito|Núcleo/i)
  await expect(vista.getByRole('tab')).toHaveCount(0)
  await win.screenshot({ path: join(SALIDA, 'tp5-vacio.png') })
  await app.close()
})

test('Frentes de un juego: solo los frentes, y el que vuelve a tener trabajo dice En curso', async () => {
  const { app, win } = await abrir()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await irAFrentes(win)
  const vista = win.locator('[data-seccion="mapa"]')
  await expect(vista.getByRole('tab')).toHaveText([/Clima/, /Sonido/, /Pantallas/])
  await expect(vista).not.toContainText(/hito/i)
  await expect(vista.locator('.camino')).toContainText('Tres lluvias para comparar')
  await vista.getByRole('tab', { name: 'Sonido' }).click()
  await expect(vista.locator('.estado-frente')).toHaveText('En curso')
  await win.screenshot({ path: join(SALIDA, 'tp5-frentes.png') })
  await vista.getByRole('switch', { name: /Archivados/ }).click()
  await vista.getByRole('tab', { name: 'Luz' }).click()
  await expect(vista.locator('.estado-frente')).toHaveText('Archivado')
  await app.close()
})

test('sin frentes pero con una pregunta suelta, se ve el Núcleo con ella', async () => {
  await rm(join(raiz, 'Alfa/docs/modulos'), { recursive: true })
  await escribir('Alfa/docs/estado.md', estado({ preguntas: PREGUNTA }))
  const { app, win } = await abrir()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await irAFrentes(win)
  const vista = win.locator('[data-seccion="mapa"]')
  await expect(vista.getByRole('region', { name: 'Núcleo' })).toContainText('¿Cómo se llama el juego?')
  await expect(vista).toContainText('Todavía no hay frentes')
  await expect(vista).not.toContainText(/hito/i)
  await win.screenshot({ path: join(SALIDA, 'tp5-nucleo.png') })
  await app.close()
})

test('si el tipo cambia por fuera con Frentes abierto, la sección se pone al día sola', async () => {
  await escribir('Alfa/.proyecto.json', ficha())
  const { app, win } = await abrir()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await irAFrentes(win)
  const vista = win.locator('[data-seccion="mapa"]')
  await expect(vista.getByRole('tab', { name: 'Hitos' })).toBeVisible()
  await escribir('Alfa/.proyecto.json', ficha('juego'))
  await expect(vista.getByRole('tab', { name: 'Clima' })).toBeVisible()
  await expect(vista).not.toContainText(/hito/i)
  await escribir('Alfa/.proyecto.json', ficha())
  await expect(vista.getByRole('tab', { name: 'Hitos' })).toBeVisible()
  await app.close()
})

test('una app pasa a juego, cita el pedido y, al volver, los hitos están como antes', async () => {
  await escribir('Alfa/.proyecto.json', ficha())
  const { app, win } = await abrir()
  const alfa = win.locator('.tarjeta', { hasText: 'Alfa' })
  const menu = win.getByRole('menu', { name: 'Acciones de Alfa' })
  await alfa.click({ button: 'right' })
  await menu.getByRole('menuitemradio', { name: 'Juego' }).click()
  await expect(alfa.locator('.estado-t')).toHaveText('en desarrollo · juego')
  const aviso = win.locator('.aviso-accion')
  await expect(aviso).toContainText('Alfa ahora es un juego: deja de mostrar los hitos.')
  await aviso.getByRole('button', { name: 'Pedírselo a la IA' }).click()
  await expect(win.locator('.compositor .citado')).toContainText('Pasó a juego')
  await expect(win.locator('.hilo .turno')).toHaveCount(0)
  await irAFrentes(win)
  const vista = win.locator('[data-seccion="mapa"]')
  await expect(vista.getByRole('tab', { name: 'Clima' })).toBeVisible()
  await expect(vista).not.toContainText(/hito/i)
  await win.getByRole('button', { name: 'Inicio' }).first().click()
  await alfa.click({ button: 'right' })
  await menu.getByRole('menuitemradio', { name: 'App' }).click()
  await expect(alfa.locator('.estado-t')).toHaveText('en desarrollo · app')
  await alfa.click()
  await irAFrentes(win)
  await expect(vista).toContainText('Hito 4 · UX')
  await expect(vista.getByRole('tab', { name: 'Hitos' })).toBeVisible()
  await app.close()
})
