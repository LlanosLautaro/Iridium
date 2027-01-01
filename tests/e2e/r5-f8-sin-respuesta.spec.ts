// F8 cuando la extensión no contesta (2026-12-04): el service worker de la extensión puede quedarse sin responder y la
// tarjeta del comentario esperaba su respuesta sin límite: F8 resaltaba pero el cuadro para escribir no aparecía, en la
// ventana de Iridium y en las maquetas. Acá el service worker recibe los pedidos y no contesta nunca: la tarjeta tiene
// que salir igual, como con Iridium cerrado, y Dejar no se queda en «Guardando…».
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { type ElectronApplication, expect, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

const PUERTO = 47395

let base: string
let iridium: ElectronApplication | null = null

const TARJETA = `(() => { const c = document.querySelector('iridium-revision'); return c?.shadowRoot?.querySelector('.tarjeta')?.textContent ?? '' })()`

test.beforeAll(async () => {
  await mkdir(join(process.cwd(), 'tests', 'e2e', '.tmp'), { recursive: true })
  base = await mkdtemp(join(process.cwd(), 'tests', 'e2e', '.tmp', 'r5-f8-'))
  const raiz = join(base, 'PROYECTOS')
  const datos = join(base, 'datos')
  await mkdir(join(raiz, 'Alfa', 'docs'), { recursive: true })
  await mkdir(datos, { recursive: true })
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  await writeFile(
    join(raiz, 'Alfa', 'docs', 'estado.md'),
    '# Estado del proyecto\n\n**Última actualización:** 2026-12-04\n\n## Hito actual\n7 — Construcción — en curso\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nSeguir.\n',
  )
  // La extensión con el puerto de la prueba, la capa abierta (para leerla desde afuera) y el service worker mudo.
  const extension = join(base, 'extension')
  await cp(join(process.cwd(), 'out', 'extension'), extension, { recursive: true })
  const sw = join(extension, 'js', 'sw.js')
  const mudo = (await readFile(sw, 'utf8'))
    .replace('const PUERTO = 47321', `const PUERTO = ${PUERTO}`)
    .replace('void atender(mensaje, remitente).then(responder);', '')
  expect(mudo).not.toContain('.then(responder)')
  await writeFile(sw, mudo)
  const sel = join(extension, 'js', 'selector.js')
  await writeFile(sel, (await readFile(sel, 'utf8')).replace(`mode: "closed"`, `mode: "open"`))
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION_PUERTO: String(PUERTO),
    IRIDIUM_AYUDANTE: join(extension, 'electron', 'ayudante.mjs'),
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  iridium = await electron.launch({ args: ['.'], env })
})

test.afterAll(async () => {
  await cerrarAbiertas()
  await iridium?.close()
  await rm(base, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

test('sin respuesta de la extensión, F8 y un clic abren la tarjeta igual y Dejar avisa', async () => {
  const win = await (iridium as ElectronApplication).firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  const tarjeta = win.locator('.tarjeta', { hasText: 'Alfa' })
  await tarjeta.waitFor()

  // La extensión entra con la página: F8 hasta que aparezca la capa del modo comentar.
  await expect
    .poll(
      async () => {
        if (!(await win.evaluate(() => !!document.querySelector('iridium-revision'))))
          await win.keyboard.press('F8')
        await win.waitForTimeout(300)
        return win.evaluate(() => !!document.querySelector('iridium-revision'))
      },
      { timeout: 20_000 },
    )
    .toBe(true)

  const caja = await tarjeta.boundingBox()
  if (!caja) throw new Error('Sin la tarjeta de Alfa')
  await win.mouse.move(caja.x + 20, caja.y + 20)
  await win.mouse.click(caja.x + 20, caja.y + 20)
  // Antes no salía nunca; ahora, a lo sumo tras la espera de cada pedido, como con Iridium cerrado.
  await expect.poll(() => win.evaluate(TARJETA), { timeout: 12_000 }).toContain('Iridium está cerrado')

  await win.keyboard.type('esto no llega')
  await win.keyboard.press('Enter')
  await expect
    .poll(() => win.evaluate(TARJETA), { timeout: 45_000 })
    .toContain('Iridium no respondió. Lo escrito sigue acá.')
  expect(
    await win.evaluate(
      () =>
        (
          document
            .querySelector('iridium-revision')
            ?.shadowRoot?.querySelector('textarea') as HTMLTextAreaElement
        )?.value,
    ),
  ).toBe('esto no llega')
  await win.screenshot({ path: 'test-results/r5-f8-sin-respuesta.png' })
})
