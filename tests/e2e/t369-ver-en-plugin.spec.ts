// T-369 con la app abierta (D-434) y el motor falso (`/mi-skill` contesta lo que se le escribe): lo que la IA nombra de
// un plugin se ve con su captura y un botón que lo abre justo ahí, desde el chat y desde una pregunta, cerrado o ya
// abierto en otra cosa; y el apagado, el que no existe, el viejo, lo que ya no está y una cita con código adentro.
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import type { ApiIridium } from '../../src/compartido/puente'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

let raiz: string
let datos: string
let app: ElectronApplication
let win: Page

/** Con vista propia, y lenta en dibujar su lista: lo nombrado tiene que quedar a la vista igual. */
const MODELOS = `
const TODOS = { mochila: 'La mochila', 'armas/pico 2.glb': 'El pico' }
let elegido = null
export default function ($) {
  $.al('mostrar', async () => {
    await new Promise((r) => setTimeout(r, 400))
    elegido = null
    document.body.innerHTML = '<h3 class="bloque-titulo">Todos los modelos</h3><p id="elegido">ninguno</p>'
  })
  $.al('ver', ({ que }) => {
    window.recibido = que
    if (!Object.hasOwn(TODOS, que)) return false
    document.getElementById('elegido').textContent = 'Viendo ' + TODOS[que]
  })
}`
const FIGURAS = `
const lista = (t) => [{ tipo: 'titulo', texto: t }]
export default function ($) {
  $.al('mostrar', () => $.mostrar(lista('Todas las figuras')))
  $.al('ver', ({ que }) => $.mostrar(lista('Viendo ' + que)))
}`
const VIEJO = `
export default function ($) {
  $.al('mostrar', () => { document.body.innerHTML = '<h3 class="bloque-titulo">El de siempre</h3>' })
}`
const captura = (color: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500"><rect width="800" height="500" fill="#234"/><circle cx="400" cy="250" r="160" fill="${color}"/></svg>`

test.setTimeout(120_000)
test.beforeAll(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  const plugin = (c: string, nombre: string, codigo: string, vista = 'propia') => ({
    [`.iridium/plugins/${c}/plugin.json`]: JSON.stringify({ contrato: 1, nombre, vista }),
    [`.iridium/plugins/${c}/plugin.js`]: codigo,
  })
  const archivos: Record<string, string> = {
    'docs/estado.md':
      '# Estado\n\n## Preguntas abiertas\n- **Q-1 — ¿Va el pico?**\n  Tipo: decisión\n  Decide: si el pico queda así.\n  Contexto: [El pico](<plugin:modelos/armas/pico 2.glb>) (`capturas/pico.svg`).\n  Opciones:\n  A) Sí (recomendada: se lee bien) — sigo\n  B) No — lo rehago\n\n## Próximo paso\nSeguir.\n',
    'docs/capturas/mochila.svg': captura('#c84'),
    'docs/capturas/pico.svg': captura('#8ac'),
    ...plugin('modelos', 'Modelos', MODELOS),
    ...plugin('figuras', 'Figuras', FIGURAS, 'piezas'),
    ...plugin('viejo', 'Viejo', VIEJO),
    ...plugin('quieto', 'Quieto', VIEJO),
  }
  for (const [ruta, texto] of Object.entries(archivos)) {
    await mkdir(join(raiz, 'Alfa', ruta, '..'), { recursive: true })
    await writeFile(join(raiz, 'Alfa', ruta), texto)
  }
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_FALSO_PASO_MS: '40',
    IRIDIUM_REVISION: 'no',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  app = await electron.launch({ args: ['.'], env })
  win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
})
test.afterAll(async () => {
  await cerrarAbiertas()
  await app?.close()
  for (const c of [raiz, datos])
    await rm(c, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

const foto = (nombre: string) => win.screenshot({ path: `test-results/t369-${nombre}.png` })
const decir = async (texto: string) => {
  const campo = win.getByRole('textbox', { name: 'Mensaje para la IA' })
  await campo.fill(`/mi-skill ${texto}`)
  await campo.press('Enter')
}
const boton = (nombre: string) => win.locator('.hilo').getByRole('button', { name: nombre }).last()
/** En la página del plugin de esa carpeta que está en su sección. */
const enVista = <T>(carpeta: string, js: string): Promise<T | null> =>
  app.evaluate(
    async ({ webContents }, [c, codigo]) => {
      const w = webContents
        .getAllWebContents()
        .find((x) => x.getType() === 'webview' && x.getURL().startsWith(`iridium-plugin://${c}/`))
      return w && !w.isLoading() ? w.executeJavaScript(codigo) : null
    },
    [carpeta, js] as const,
  )
const elegido = () => enVista<string>('modelos', `document.getElementById('elegido')?.textContent ?? ''`)
const alaVista = (carpeta: string) =>
  win.locator(`[data-plugin="${carpeta}"]:is(.vista-plugin, .panel-plugin)`)

test('desde el chat, la captura y el botón abren el plugin justo ahí, cerrado o ya abierto en otra cosa', async () => {
  await decir('Quedó [La mochila](plugin:modelos/mochila) (`docs/capturas/mochila.svg`).')
  const ver = boton('Ver La mochila en Modelos')
  await expect(ver).toBeVisible({ timeout: 20_000 })
  const imagen = win.locator('.hilo .en-plugin').getByRole('button', { name: 'mochila.svg' })
  await expect.poll(() => imagen.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBe(800)
  await foto('chat')
  await imagen.click()
  await expect(win.getByRole('dialog', { name: 'mochila.svg' })).toBeVisible()
  await win.keyboard.press('Escape')

  await ver.click()
  await expect(alaVista('modelos')).toBeVisible()
  await expect.poll(elegido, { timeout: 20_000 }).toBe('Viendo La mochila')
  await foto('abierto')
  // Ya abierto en la mochila: otra cosa, con espacio y carpeta, desde su enlace en el texto.
  await decir('Y [El pico](<plugin:modelos/armas/pico 2.glb>) (`docs/capturas/pico.svg`).')
  await win.locator('.hilo a', { hasText: 'El pico' }).last().click()
  await expect.poll(elegido).toBe('Viendo El pico')
  await ver.click()
  await expect.poll(elegido).toBe('Viendo La mochila')
  await expect(win.getByText('Entendido')).toHaveCount(0)
})

test('desde una pregunta', async () => {
  await win
    .getByRole('navigation', { name: 'Secciones del proyecto' })
    .getByRole('button', { name: /Pendientes|Bandeja/ })
    .click()
  const q = win.locator('[data-q="Q-1"]')
  if (!(await q.locator('.en-plugin').isVisible())) await q.locator('.cab-q').click()
  await expect(q.locator('.en-plugin img')).toHaveCount(1)
  await expect(q.locator('.mirar-chat img')).toHaveCount(1)
  await foto('pregunta')
  await q.getByRole('button', { name: 'Ver El pico en Modelos' }).click()
  await expect(alaVista('modelos')).toBeVisible()
  await expect.poll(elegido, { timeout: 20_000 }).toBe('Viendo El pico')
  await foto('desde-pregunta')
})

test('en un panel de piezas, también', async () => {
  await decir('Mira [El cubo](plugin:figuras/cubo).')
  await boton('Ver El cubo en Figuras').click({ timeout: 20_000 })
  await expect(alaVista('figuras').getByRole('heading', { name: 'Viendo cubo' })).toBeVisible({
    timeout: 20_000,
  })
  await foto('piezas')
})

test('lo que ya no está y una cita con código adentro: se dice, y llega como texto', async () => {
  const malo = `"><img src=x onerror=window.roto=1>`
  await decir('Mira [La silla](plugin:modelos/silla).')
  await boton('Ver La silla en Modelos').click({ timeout: 20_000 })
  await expect(alaVista('modelos').getByText('«La silla» no está en Modelos')).toBeVisible({
    timeout: 20_000,
  })
  await foto('no-esta')
  await alaVista('modelos').getByRole('button', { name: 'Entendido' }).click()
  await expect(alaVista('modelos').getByText('no está en Modelos')).toHaveCount(0)

  await decir(`Mira [Rara](plugin:modelos/${encodeURIComponent(malo)}).`)
  await boton('Ver Rara en Modelos').click({ timeout: 20_000 })
  await expect.poll(() => enVista<string>('modelos', 'window.recibido')).toBe(malo)
  expect(await enVista('modelos', 'typeof window.roto + document.images.length')).toBe('undefined0')
  expect(await win.evaluate(() => (window as unknown as { roto?: number }).roto)).toBeUndefined()
})

test('un plugin viejo se abre como siempre y lo dice, sin contar como falla', async () => {
  await decir('Mira [La mesa](plugin:viejo/mesa).')
  for (let i = 0; i < 4; i++) {
    await boton('Ver La mesa en Viejo').click({ timeout: 20_000 })
    await expect(alaVista('viejo').getByText('Viejo todavía no sabe abrirse justo en «La mesa»')).toBeVisible(
      {
        timeout: 20_000,
      },
    )
  }
  expect(await enVista('viejo', 'document.body.textContent')).toBe('El de siempre')
  await foto('viejo')
  const guardado = JSON.parse(await readFile(join(datos, 'plugins.json'), 'utf8'))
  const entradas = Object.values(guardado.proyectos)[0] as Record<
    string,
    { prendido: boolean; fallas: number }
  >
  expect(entradas.viejo).toMatchObject({ prendido: true, fallas: 0 })
})

test('apagado, que no existe o mal citado: lo dice un aviso y no cambia de sección', async () => {
  await win.evaluate(
    (r) => (window as unknown as Window & { iridium: ApiIridium }).iridium.apagarPlugin(r, 'quieto'),
    join(raiz, 'Alfa'),
  )
  await decir('[Uno](plugin:quieto/uno), [La nube](plugin:sonidos/nube) y [Suelta](plugin:modelos).')
  await boton('Ver Uno en Quieto').click({ timeout: 20_000 })
  const aviso = (c: string) => win.locator(`[data-aviso-plugin="${c}"]`)
  await expect(aviso('quieto')).toContainText('Está en el plugin Quieto, que no está prendido')
  await foto('apagado')
  await boton('Ver La nube en sonidos').click()
  await expect(aviso('sonidos')).toContainText('no tiene un plugin «sonidos»')
  await win.locator('.hilo a', { hasText: 'Suelta' }).last().click()
  await expect(win.getByText('La IA lo citó mal')).toBeVisible()
  await foto('no-hay')
  await expect(alaVista('viejo')).toBeVisible()
  await aviso('quieto').getByRole('button', { name: 'Ver en Ajustes' }).click()
  await expect(win.getByRole('switch', { name: 'Usar Quieto' })).toBeVisible()
  await foto('ajustes')
})
