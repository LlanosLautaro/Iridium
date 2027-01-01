// T-307 (D-383), con la app abierta y el motor falso: en Ideas, una idea evaluada dice si conviene aprobarla o
// rechazarla, y al abrirla, por qué; al decidir, la estrella se va.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

const TRABAJO = `# Trabajo

## T-1 — Un sonido cuando la IA termina
Estado: nueva · Idea: usuario · Fecha: 2026-11-07
Evaluada el 2026-11-08: chica, del Núcleo. Va sola.
Recomendación: aprobar — te avisa sin tener que mirar la ventana.

## T-2 — El Mapa como una red de pasos
Estado: nueva · Idea: IA · Fecha: 2026-11-06
Evaluada el 2026-11-08: grande, del frente Mapa.
Recomendación: rechazar — el Mapa de ahora ya muestra lo mismo.
Un paso por frente, con flechas entre ellos.

## T-3 — Dictado
Estado: nueva · Idea: usuario · Fecha: 2026-11-05
`

test.afterEach(cerrarAbiertas)

test('la recomendación de la IA en el renglón y en la idea abierta (T-307)', async () => {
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
    // Abierta, una idea del usuario no repite su título en el renglón (T-312): se la encuentra por su nombre.
    const fila = (t: string) =>
      ideas.locator(`.idp-item:has-text("${t}"), .idp-item:has(.idp-abrir[aria-label*="${t}"])`)
    await expect(fila('Un sonido')).toContainText('Conviene aprobar')
    await expect(fila('El Mapa')).toContainText('Conviene rechazar')
    await expect(fila('Dictado').locator('.recomendada')).toHaveCount(0)

    // La de la IA: el porqué aparte, y su texto sin repetir la línea.
    await fila('El Mapa').locator('.idp-abrir').click()
    const dicho = ideas.getByRole('note', { name: 'Lo que dice la IA de esta idea' })
    await expect(dicho).toContainText('Conviene rechazarla')
    await expect(dicho).toContainText('El Mapa de ahora ya muestra lo mismo')
    await expect(ideas.locator('.idp-texto-ia')).not.toContainText('Recomendación:')

    // La del usuario: también la evaluación, que no está en su nota.
    await fila('Un sonido').locator('.idp-abrir').click()
    await expect(dicho).toContainText('Te avisa sin tener que mirar la ventana')
    await expect(dicho).toContainText('Chica, del Núcleo. Va sola.')
    await win.screenshot({ path: 'test-results/t307-recomendacion.png' })

    // Decidida, la recomendación ya no hace falta.
    await ideas.getByRole('button', { name: 'Aprobar', exact: true }).click()
    await expect(fila('Un sonido')).toContainText('Aprobada')
    await expect(fila('Un sonido').locator('.recomendada')).toHaveCount(0)
    await expect(dicho).toHaveCount(0)
  } finally {
    await cerrarAbiertas()
    await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
    await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  }
})
