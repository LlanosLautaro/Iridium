// R-225, con la app abierta y el motor falso: el clic derecho sobre un archivo que se nombra copia su ruta entera, en la
// Bandeja, Docs y Archivos. El portapapeles se reemplaza adentro de la página: el del usuario no se toca.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, type Locator, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

let raiz: string
let datos: string

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
})
test.afterEach(async () => {
  await cerrarAbiertas()
  for (const c of [raiz, datos])
    await rm(c, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

const ESTADO = `# Estado del proyecto

El detalle, en \`modulos/arma/ensayo.md\`.

## Hito actual
7 — Construcción — en curso

## Preguntas abiertas
- **Q-1 — Manda el pedido**
  Tipo: tarea
  Contexto: El pedido, para copiar: \`modulos/arma/ensayo.md\` › El pedido.
  - [ ] Mándalo

## Próximo paso
Seguir.
`

test('el clic derecho sobre un archivo copia su ruta entera (R-225)', async () => {
  const docs = join(raiz, 'Alfa/docs')
  await mkdir(join(docs, 'modulos/arma'), { recursive: true })
  await writeFile(join(docs, 'estado.md'), ESTADO)
  await writeFile(join(docs, 'modulos/arma/ensayo.md'), '# Ensayo\n\n## El pedido\nUn arma.\n')
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_OCULTA: '1',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  try {
    const win = await app.firstWindow()
    await win.setViewportSize({ width: 1440, height: 900 })
    await win.evaluate(() => {
      const w = window as unknown as { copiado: string; falla: boolean }
      w.copiado = ''
      w.falla = false
      navigator.clipboard.writeText = async (t) => {
        if (w.falla) throw new Error('ocupado')
        w.copiado = t
      }
    })
    const copiado = () => win.evaluate(() => (window as unknown as { copiado: string }).copiado)
    const ENSAYO = join(raiz, 'Alfa', 'docs', 'modulos', 'arma', 'ensayo.md')
    const menu = win.getByRole('menu', { name: 'Acciones del archivo' })
    const copiar = async (win: Page, l: Locator, espera: string) => {
      await win.evaluate(() => {
        ;(window as unknown as { copiado: string }).copiado = ''
      })
      await l.click({ button: 'right' })
      await menu.getByRole('menuitem', { name: 'Copiar la ruta' }).click()
      await expect(menu.getByText('Ruta copiada')).toBeVisible()
      expect(await copiado()).toBe(espera)
      await expect(menu).toHaveCount(0)
    }
    const seccion = (name: string | RegExp) =>
      win.getByRole('navigation', { name: 'Secciones del proyecto' }).getByRole('button', { name }).click()

    await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
    await seccion(/Bandeja/)
    const pregunta = win.locator('[data-q="Q-1"]')
    const enlace = pregunta.locator('code a[data-doc]').first()
    if (!(await enlace.isVisible())) await pregunta.getByRole('button', { name: /detalle/i }).click()
    await enlace.click({ button: 'right' })
    await expect(menu).toBeVisible()
    await win.screenshot({ path: 'test-results/r225-menu.png' })
    // Esc lo cierra sin copiar; si copiar falla, lo dice y deja reintentar.
    await win.keyboard.press('Escape')
    await expect(menu).toHaveCount(0)
    expect(await copiado()).toBe('')
    await win.evaluate(() => {
      ;(window as unknown as { falla: boolean }).falla = true
    })
    await enlace.click({ button: 'right' })
    await menu.getByRole('menuitem').click()
    await expect(menu.getByText('No se pudo copiar')).toBeVisible()
    await win.evaluate(() => {
      ;(window as unknown as { falla: boolean }).falla = false
    })
    await win.keyboard.press('Escape')
    await copiar(win, enlace, ENSAYO)
    // Fuera de un archivo no hay menú.
    await pregunta.getByText('Manda el pedido').click({ button: 'right' })
    await expect(menu).toHaveCount(0)

    await seccion('Docs')
    await copiar(win, win.locator('.docs-texto a[data-doc]').first(), ENSAYO)
    await copiar(win, win.locator('.docs-ruta'), join(raiz, 'Alfa', 'docs', 'estado.md'))
    await copiar(win, win.locator('.arbol .nodo.elegido'), join(raiz, 'Alfa', 'docs', 'estado.md'))

    await seccion('Archivos')
    await copiar(
      win,
      win.locator('.archivos-carpeta > button', { hasText: 'docs' }).first(),
      join(raiz, 'Alfa', 'docs'),
    )
  } finally {
    await app.close()
  }
})
