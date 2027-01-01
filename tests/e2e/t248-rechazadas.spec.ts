// T-248, con la app abierta y el motor falso: rechazar sigue siendo un clic y deja el campo para decir por qué, si se
// quiere; el porqué se lee en el renglón. Las rechazadas hace más de un mes se pliegan al final.
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

const dia = (dias: number) => {
  const d = new Date(Date.now() - dias * 86_400_000)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const TRABAJO = `# Trabajo

## T-1 — Un sonido cuando la IA termina
Estado: nueva · Idea: usuario · Fecha: 2026-11-07

## T-2 — El Mapa como una red de pasos
Estado: nueva · Idea: IA · Fecha: 2026-11-06
Un paso por frente, con flechas entre ellos.

## T-3 — Dictado
Estado: descartado · Idea: usuario · Fecha: 2026-01-05
Rechazada el ${dia(60)}: ya lo hace Windows

## T-4 — Un tema claro
Estado: descartado · Idea: IA · Fecha: 2026-01-04
Rechazada el ${dia(5)}: me gusta el negro
`

test.afterEach(cerrarAbiertas)

test('decir por qué se rechaza una idea, y las viejas plegadas (T-248)', async () => {
  const raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  const datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await mkdir(join(raiz, 'Alfa/docs'), { recursive: true })
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  await writeFile(
    join(raiz, 'Alfa/docs/estado.md'),
    '# Estado del proyecto\n\n## Hito actual\n7 — Construcción — en curso\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nSeguir.\n',
  )
  await writeFile(join(raiz, 'Alfa/docs/README.md'), '# Docs\n\n**Framework:** 2026-11-16\n')
  await writeFile(join(raiz, 'Alfa/docs/trabajo.md'), TRABAJO)
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  try {
    const win = await app.firstWindow()
    await win.setViewportSize({ width: 1440, height: 900 })
    await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
    await win
      .getByRole('navigation', { name: 'Secciones del proyecto' })
      .getByRole('button', { name: 'Ideas' })
      .click()
    const ideas = win.locator('[data-seccion="ideas"]')
    const fila = (t: string) => ideas.locator('.idp-item', { hasText: t })
    const filtros = ideas.getByRole('group', { name: 'Filtrar ideas' })
    const archivo = join(raiz, 'Alfa/docs/trabajo.md')
    const trabajo = async () => (await readFile(archivo, 'utf8')).replaceAll('\r\n', '\n')
    const campo = ideas.getByRole('textbox', { name: 'Por qué la rechazas' })

    // La vieja está plegada, con su cuenta; la reciente, en la lista con su porqué.
    await expect(fila('Un tema claro')).toContainText('me gusta el negro')
    const viejas = ideas.locator('details', { hasText: 'Rechazadas hace más de un mes' })
    await expect(fila('Dictado')).toBeHidden()
    await viejas.locator('summary').click()
    await expect(fila('Dictado')).toContainText('ya lo hace Windows')
    await viejas.locator('summary').click()

    // Desde el menú y con un filtro que ya no la muestra: queda abierta, con el foco en el campo.
    await filtros.getByRole('button', { name: /^Sin evaluar/ }).click()
    await fila('El Mapa').locator('.idp-abrir').click({ button: 'right' })
    await win.getByRole('menuitemcheckbox', { name: 'Rechazar' }).click()
    await expect(campo).toBeFocused()
    await expect.poll(trabajo).toContain(`Rechazada el ${dia(0)} por el usuario.`)
    await campo.fill('El Mapa de ahora alcanza')
    await campo.press('Enter')
    await expect(fila('El Mapa')).toContainText('El Mapa de ahora alcanza')
    await expect.poll(trabajo).toContain(`Rechazada el ${dia(0)}: El Mapa de ahora alcanza`)
    await expect(ideas.locator('.idp-texto-ia')).not.toContainText('Rechazada el')
    await win.screenshot({ path: 'test-results/t248-motivo.png' })
    await campo.press('Escape')
    await expect(fila('El Mapa')).toHaveCount(0)

    // En una del usuario: cerrarla sin Enter guarda lo escrito.
    await filtros.getByRole('button', { name: /^Todo/ }).click()
    await fila('Un sonido').locator('.idp-abrir').click()
    await ideas.getByRole('button', { name: 'Rechazar', exact: true }).click()
    await expect(campo).toBeFocused()
    await campo.fill('Me distrae')
    await campo.press('Escape')
    await expect(fila('Un sonido')).toContainText('Me distrae')

    // Cerrar el proyecto sin Enter tampoco lo pierde (lo encontró el evaluador).
    await fila('Un sonido').locator('.idp-abrir').click()
    await campo.fill('Me distrae mucho')
    await win.getByRole('button', { name: 'Cerrar Alfa' }).click()
    await expect.poll(trabajo).toContain(`Rechazada el ${dia(0)}: Me distrae mucho`)
    await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
    await win
      .getByRole('navigation', { name: 'Secciones del proyecto' })
      .getByRole('button', { name: 'Ideas' })
      .click()
    await expect(fila('Un sonido').locator('.detalle')).toHaveAttribute('title', 'Me distrae mucho')

    // Volver a sin evaluar se lleva el porqué.
    if ((await campo.count()) === 0) await fila('Un sonido').locator('.idp-abrir').click()
    await ideas.getByRole('button', { name: 'Rechazada', exact: true }).click()
    await expect(campo).toHaveCount(0)
    await expect.poll(trabajo).not.toContain('Me distrae')
    await ideas.locator('.idp-nota').press('Escape')

    await filtros.getByRole('button', { name: /^Rechazadas/ }).click()
    await viejas.locator('summary').click()
    await expect(fila('Dictado')).toBeVisible()
    await win.screenshot({ path: 'test-results/t248-viejas.png' })
  } finally {
    await cerrarAbiertas()
    await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
    await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  }
})
