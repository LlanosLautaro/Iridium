// TP-I3 con la app abierta y el motor falso (T-278, D-395; maqueta `sin-hitos-a`): crear un espacio, su tarjeta, la
// sección Trabajo en lugar de Frentes, un frente en un espacio y pasar una app a espacio y de vuelta.
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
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
const ficha = (extra: Record<string, unknown> = {}) =>
  JSON.stringify({
    version: 1,
    descripcion: 'El mantenimiento de la PC.',
    estado: 'en-uso',
    etiquetas: [],
    icono: null,
    archivado: false,
    reemplazadoPor: null,
    ...extra,
  })
const README = '# Docs\n\n**Framework:** 2099-01-01\n'
const estado = (modulos = '', hitos = '') =>
  `# Estado\n\n**Última actualización:** 2026-12-23\n\n${hitos}${modulos}## Preguntas abiertas\n- **Q-9 — ¿Borro la copia vieja de las fotos?**\n  Tipo: consulta\n\n## Próximo paso\nSeguir.\n`
const HITOS =
  '## Hito actual\n9 — Lanzamiento — en curso\n\n## Progreso de hitos\n| # | Hito | Estado | Documento |\n|---|---|---|---|\n| 8 | Pruebas y calidad | hecho | `08-calidad.md` |\n| 9 | Lanzamiento | en curso | `09-lanzamiento.md` |\n\n'
const TRABAJO = [
  '# Trabajo',
  ...Array.from(
    { length: 12 },
    (_, i) =>
      `## T-${i + 1} — Tarea hecha ${i + 1}\nEstado: hecho\nHecho el 2026-12-${String(i + 1).padStart(2, '0')}: listo.`,
  ),
  '## T-14 — Medir qué carpetas ocupan más\nEstado: en curso',
  '## T-15 — Desinstalar lo que no se usa\nEstado: pendiente · Tamaño: chico',
  '## T-16 — Revisar lo que arranca con Windows\nEstado: pendiente · Tamaño: chico, sola',
  '## T-17 — Pasar los videos al disco grande\nEstado: pendiente · Tamaño: mediano',
].join('\n\n')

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
const barra = (win: Page) => win.getByRole('navigation', { name: 'Secciones del proyecto' })

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-tp3-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-tp3-datos-'))
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  await escribir('Alfa/.proyecto.json', ficha({ tipo: 'espacio' }))
  await escribir('Alfa/docs/README.md', README)
  await escribir('Alfa/docs/estado.md', estado())
  await escribir('Alfa/docs/trabajo.md', TRABAJO)
})

test.afterEach(async () => {
  await cerrarAbiertas()
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

test('crear un espacio: nace en uso, sin hitos, y Trabajo dice que no hay nada', async () => {
  const { app, win } = await abrir()
  await win.getByRole('button', { name: 'Nuevo proyecto' }).click()
  const cuadro = win.getByRole('dialog', { name: 'Nuevo proyecto' })
  const espacio = cuadro.getByRole('radio', { name: 'Espacio', exact: true })
  await expect(espacio).toHaveAccessibleDescription(
    'Trabajos sueltos sobre algo tuyo, sin una app que terminar.',
  )
  await cuadro.getByRole('textbox', { name: 'Nombre' }).fill('Beta')
  await espacio.check()
  await win.screenshot({ path: join(SALIDA, 'tp3-nuevo.png') })
  await cuadro.getByRole('button', { name: 'Crear' }).click()
  await expect(cuadro).toHaveCount(0)
  await barra(win).getByRole('button', { name: 'Trabajo' }).click()
  await expect(win.locator('[data-seccion="mapa"]')).toContainText('Todavía no hay trabajos anotados')
  await win.screenshot({ path: join(SALIDA, 'tp3-vacio.png') })
  await win.getByRole('button', { name: 'Inicio' }).first().click()
  const beta = win.locator('.tarjeta', { hasText: 'Beta' })
  await expect(beta.locator('.estado-t')).toHaveText('en uso · espacio')
  await expect(beta.locator('.pie-t')).toHaveCount(0)
  await app.close()
})

test('la tarjeta dice su tipo y no cuánto falta; Trabajo muestra lo que espera, lo de ahora, lo que falta y lo hecho', async () => {
  const { app, win } = await abrir()
  const alfa = win.locator('.tarjeta', { hasText: 'Alfa' })
  await expect(alfa.locator('.estado-t')).toHaveText('en uso · espacio')
  await expect(alfa.locator('.pie-t')).toHaveCount(0)
  await expect(alfa).not.toHaveAttribute('aria-label', /[Hh]ito|por hacer/)
  await win.screenshot({ path: join(SALIDA, 'tp3-tarjeta.png') })
  await alfa.click()
  await expect(barra(win).getByRole('button', { name: 'Frentes' })).toHaveCount(0)
  await barra(win).getByRole('button', { name: 'Trabajo' }).click()
  const vista = win.locator('[data-seccion="mapa"]')
  await expect(vista.getByRole('heading', { level: 1, name: 'Trabajo' })).toBeVisible()
  await expect(vista).toContainText('¿Borro la copia vieja de las fotos?')
  await expect(vista.getByRole('region', { name: 'Ahora' })).toContainText('Medir qué carpetas ocupan más')
  const falta = vista.getByRole('region', { name: 'Por hacer' })
  await expect(falta.locator('.fila')).toHaveCount(3)
  await expect(falta.locator('.fila', { hasText: 'T-16' })).toContainText('sola')
  const hecho = vista.getByRole('region', { name: 'Hecho' })
  await expect(hecho.locator('.fila .codigo')).toHaveText(['T-12', 'T-11', 'T-10'])
  await expect(vista).not.toContainText(/hito/i)
  await win.screenshot({ path: join(SALIDA, 'tp3-trabajo.png') })
  await hecho.getByRole('button', { name: 'Ver los otros 9' }).click()
  await expect(hecho.locator('.fila')).toHaveCount(12)
  await falta.locator('.fila', { hasText: 'T-17' }).click()
  await expect(win.locator('[data-seccion="docs"]')).toContainText('Pasar los videos al disco grande')
  await expect(win.getByRole('button', { name: 'Atrás' })).toHaveAttribute('title', /Volver a Trabajo/)
  await app.close()
})

test('un espacio con un frente lo muestra al lado de lo suelto', async () => {
  await escribir(
    'Alfa/docs/estado.md',
    estado(
      '## Módulos\n| Frente | Tipo | Paso | Estado |\n|---|---|---|---|\n| Copias (`modulos/copias/estado.md`) | sección | 1 | en curso |\n\n',
    ),
  )
  await escribir(
    'Alfa/docs/modulos/copias/estado.md',
    '# Estado del módulo: Copias\n\n**Última actualización:** 2026-12-23\n\n## Ruta\n- [ ] Elegir qué se copia (chico, sola)\n\n## Próximo paso\nSeguir.\n',
  )
  const { app, win } = await abrir()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await barra(win).getByRole('button', { name: 'Trabajo' }).click()
  const vista = win.locator('[data-seccion="mapa"]')
  await expect(vista.getByRole('tab')).toHaveCount(2)
  await expect(vista.getByRole('tab', { name: 'Trabajo' })).toHaveAttribute('aria-selected', 'true')
  await win.screenshot({ path: join(SALIDA, 'tp3-frente.png') })
  await vista.getByRole('tab', { name: 'Copias' }).click()
  await expect(vista.locator('.camino')).toContainText('Elegir qué se copia')
  await app.close()
})

test('una app pasa a espacio, cita el pedido y, al volver, los hitos están como antes', async () => {
  await escribir('Alfa/.proyecto.json', ficha())
  await escribir('Alfa/docs/estado.md', estado('', HITOS))
  const { app, win } = await abrir()
  const alfa = win.locator('.tarjeta', { hasText: 'Alfa' })
  const menu = win.getByRole('menu', { name: 'Acciones de Alfa' })
  await alfa.click({ button: 'right' })
  await menu.getByRole('menuitemradio', { name: 'Espacio' }).click()
  await expect(alfa.locator('.estado-t')).toHaveText('en uso · espacio')
  const aviso = win.locator('.aviso-accion')
  await expect(aviso).toContainText('Alfa ahora es un espacio: deja de mostrar los hitos.')
  await aviso.getByRole('button', { name: 'Pedírselo a la IA' }).click()
  await expect(win.locator('.compositor .citado')).toContainText('Pasó a espacio')
  await expect(win.locator('.hilo .turno')).toHaveCount(0)
  await barra(win).getByRole('button', { name: 'Trabajo' }).click()
  await expect(win.locator('[data-seccion="mapa"]')).not.toContainText('Lanzamiento')
  await win.getByRole('button', { name: 'Inicio' }).first().click()
  await alfa.click({ button: 'right' })
  await menu.getByRole('menuitemradio', { name: 'App' }).click()
  await expect
    .poll(async () => JSON.parse(await readFile(join(raiz, 'Alfa/.proyecto.json'), 'utf8')))
    .not.toHaveProperty('tipo')
  await alfa.click()
  // El pedido de pasarlo a espacio, sin mandar, ya no vale: no queda citado.
  await expect(win.locator('.compositor')).toBeVisible()
  await expect(win.locator('.compositor .citado')).toHaveCount(0)
  await barra(win).getByRole('button', { name: 'Frentes' }).click()
  await expect(win.locator('[data-seccion="mapa"]')).toContainText('Lanzamiento')
  await app.close()
})
