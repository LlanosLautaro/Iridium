// T-312 y R-219, con la app abierta y el motor falso: la nota y el texto de una idea se leen con su formato, el título no
// se repite y el archivo no cambia; y las capturas de un documento se ven en Docs.
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

const TRABAJO = `# Trabajo

## T-1 — Hablar con Claude
Estado: nueva · Idea: usuario · Fecha: 2026-11-07

## T-2 — El Mapa como una red
Estado: nueva · Idea: IA · Fecha: 2026-11-06
Un paso por **frente**, como en \`research/mapa.md\`.
Evaluada el 2026-11-08: chica.
Recomendación: aprobar — usa lo de \`mapa.ts\`.
`
const NOTA = `Hablar con Claude

**1. Que Claude maneje Iridium**
- Con un servidor \`MCP\`.

Otro párrafo.
`
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='

test.afterEach(cerrarAbiertas)

test('la nota con su formato y sin repetir el título; las capturas en Docs', async () => {
  const raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  const datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  const docs = join(raiz, 'Alfa/docs')
  await mkdir(join(docs, 'ideas'), { recursive: true })
  await mkdir(join(docs, 'capturas'), { recursive: true })
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  await writeFile(
    join(docs, 'estado.md'),
    '# Estado del proyecto\n\n![Un claro](capturas/claro.png)\n\n## Hito actual\n7 — Construcción — en curso\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nSeguir.\n',
  )
  await writeFile(join(docs, 'capturas/claro.png'), Buffer.from(PNG, 'base64'))
  await writeFile(join(docs, 'README.md'), '# Docs\n\n**Framework:** 2026-11-16\n')
  await writeFile(join(docs, 'trabajo.md'), TRABAJO)
  const archivo = join(docs, 'ideas/T-1.md')
  await writeFile(archivo, NOTA)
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
    const barra = win.getByRole('navigation', { name: 'Secciones del proyecto' })
    await barra.getByRole('button', { name: 'Ideas' }).click()
    const ideas = win.locator('[data-seccion="ideas"]')
    const abrir = (t: string) => ideas.locator('.idp-item', { hasText: t }).locator('.idp-abrir').click()

    // El texto de la IA: sin marcas, también en la recomendación.
    await abrir('El Mapa')
    const deLaIa = ideas.locator('.idp-texto-ia')
    await expect(deLaIa.locator('strong')).toHaveText('frente')
    await expect(deLaIa.locator('code')).toHaveText('research/mapa.md')
    await expect(ideas.locator('.idp-dicho code')).toHaveText('mapa.ts')
    await win.screenshot({ path: 'test-results/t312-texto-ia.png' })

    // La nota: el título una sola vez, la negrita sin asteriscos.
    await abrir('Hablar con Claude')
    const nota = ideas.locator('.idp-nota')
    const visto = () => nota.innerText()
    await expect(nota.locator('strong')).toBeVisible()
    expect((await visto()).match(/Hablar con Claude/g)).toHaveLength(1)
    // Tampoco en el renglón: abierta, el título está en la nota, donde se edita.
    const renglon = ideas.locator('.idp-item[data-codigo="T-1"]')
    await expect(renglon).toContainText('Tu idea')
    await expect(renglon).not.toContainText('Hablar con Claude')
    expect(await visto()).toContain('1. Que Claude maneje Iridium')
    expect(await visto()).not.toMatch(/[*`]/)
    await win.screenshot({ path: 'test-results/t312-nota.png' })
    // Cerrarla sin escribir no toca el archivo.
    await win.keyboard.press('Escape')
    await expect(nota).toHaveCount(0)
    expect(await readFile(archivo, 'utf8')).toBe(NOTA)

    // Con el cursor en el párrafo se ven sus marcas; lo escrito pegado a una no se esconde al salir.
    await abrir('Hablar con Claude')
    await nota.locator('strong').click()
    expect(await visto()).toContain('**1. Que Claude maneje Iridium**')
    await win.screenshot({ path: 'test-results/t312-nota-escribiendo.png' })
    await win.keyboard.press('End')
    await win.keyboard.type(' ya')
    await nota.getByText('Otro párrafo.').click()
    await expect.poll(visto).toContain('1. Que Claude maneje Iridium ya')
    expect(await visto()).not.toContain('**')
    await win.keyboard.press('End')
    await win.keyboard.type(' Y *más*')
    await expect
      .poll(() => readFile(archivo, 'utf8').then((t) => t.replace(/\r\n/g, '\n').trimEnd()))
      .toBe(
        'Hablar con Claude\n\n**1. Que Claude maneje Iridium** ya\n- Con un servidor `MCP`.\n\nOtro párrafo. Y *más*',
      )
    // Al irse a otro campo toma su formato y no se roba el foco.
    const comentar = ideas.getByRole('textbox', { name: 'Comentar esta idea' })
    await comentar.click()
    await expect(comentar).toBeFocused()
    await expect(nota.locator('em')).toHaveText('*más*')
    expect(await visto()).not.toContain('*')

    // R-219: la captura de un documento.
    await barra.getByRole('button', { name: 'Docs' }).click()
    const img = win.locator('.docs-texto img')
    await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBe(1)
  } finally {
    await cerrarAbiertas()
    await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
    await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  }
})
