// PL-I30 con la app abierta y el motor falso (T-372, E-113): Publicar en sus diez estados contra un GitHub de mentira en
// la PC, y otra copia que se pone al día sola, sobre Bibliotecas de prueba en carpetas temporales.
import { createHash } from 'node:crypto'
import { mkdir, mkdtemp, readFile, rm, unlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'
import { GithubDeMentira } from '../github-de-mentira'

const FOTOS = 'test-results/pl30'
let base: string
let github: GithubDeMentira
const abiertas: ElectronApplication[] = []

const carpetaDe = (cual: string) => join(base, cual, 'PROYECTOS', '.iridium', 'Biblioteca')
const huella = (t: string) => createHash('sha256').update(t).digest('hex').slice(0, 32)
const entrada = (titulo: string, cuerpo: string) =>
  `# ${titulo}\n\n**Resumen:** una entrada de prueba. Todos.\n**Clase:** guía\n**Para:** app, herramienta, juego\n**Se aplica:** al probar.\n**Fuente:** propia (D-1)\n**Revisada:** 2026-12-02\n\n${cuerpo}\n\n## Dónde buscar más\n- Algo: https://ejemplo.com\n`

test.beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-e2e-pl30-'))
  github = await new GithubDeMentira().abrir()
})
test.afterEach(async () => {
  await cerrarAbiertas()
  for (const app of abiertas.splice(0)) await app.close().catch(() => {})
  await github.cerrar()
  await rm(base, { recursive: true, force: true, maxRetries: 5 })
})

/** Abre una copia de Iridium; `publica`: es la PC donde se arma. */
async function abrir(cual: string, publica: boolean): Promise<{ app: ElectronApplication; win: Page }> {
  const [datos, raiz] = [join(base, cual, 'datos'), join(base, cual, 'PROYECTOS')]
  await mkdir(datos, { recursive: true })
  await mkdir(join(base, cual, '.claude'), { recursive: true })
  await mkdir(join(base, cual, 'release'), { recursive: true })
  for (const p of ['Alfa', 'Beta', 'Zafiro Nublado']) {
    await mkdir(join(raiz, p), { recursive: true })
    await writeFile(join(raiz, p, '.proyecto.json'), JSON.stringify({ version: 1, estado: 'en-desarrollo' }))
  }
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_CLAUDE: join(base, cual, '.claude'),
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_BIBLIOTECA_GITHUB: github.base,
    ...(publica ? { IRIDIUM_RELEASE: join(base, cual, 'release') } : {}),
  } as Record<string, string>
  for (const v of ['ELECTRON_RUN_AS_NODE', 'IRIDIUM_BIBLIOTECA', 'IRIDIUM_SEMILLA']) delete env[v]
  if (!publica) delete env.IRIDIUM_RELEASE
  const app = await electron.launch({ args: ['.'], env })
  abiertas.push(app)
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible({ timeout: 30_000 })
  await win.keyboard.press('Control+4')
  await expect(win.locator('.bi-fila').first()).toBeVisible()
  return { app, win }
}

async function comoLaIa(app: ElectronApplication, args: Record<string, unknown>, proyecto = 'Alfa') {
  const c = await app.evaluate(
    (_e, r) =>
      (globalThis as { conexionIridium?: (r: string) => unknown }).conexionIridium?.(r) as {
        url: string
        llave: string
      },
    join(base, 'una', 'PROYECTOS', proyecto),
  )
  const r = await fetch(c.url, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json, text/event-stream',
      authorization: `Bearer ${c.llave}`,
    },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/call',
      params: { name: 'biblioteca_guardar', arguments: args },
    }),
  })
  const texto =
    ((await r.json()) as { result: { content: { text: string }[] } }).result.content[0]?.text ?? ''
  expect(texto).toMatch(/^(?:Entró|Se corrigió)/)
}
const leer = (ruta: string) => readFile(join(carpetaDe('una'), ruta), 'utf8')
const poner = (ruta: string, texto: string) => writeFile(join(carpetaDe('una'), ruta), texto)
const corregir = async (app: ElectronApplication, ruta: string, antes: string, despues: string) =>
  comoLaIa(app, {
    entrada: ruta,
    cambios: [{ antes, despues }],
    huella: huella(await leer(ruta)),
    porque: 'se entendía al revés',
  })

/** Nada sale de su caja ni queda cortado, de costado, en lo que se ve de la sección. */
async function nadaCortado(win: Page, donde: string) {
  const mal = await win.locator('.bi-vista').evaluate((v) => {
    const caja = v.getBoundingClientRect()
    return [...v.querySelectorAll<HTMLElement>('*')]
      .filter((x) => x.getClientRects().length && !x.closest('svg, .grupo-filtros, .solo-lector'))
      .filter((x) => {
        const r = x.getBoundingClientRect()
        return (
          r.right > caja.right + 1 ||
          r.left < caja.left - 1 ||
          (x.scrollWidth > x.clientWidth + 1 && getComputedStyle(x).display !== 'inline')
        )
      })
      .map((x) => `${x.className || x.tagName}: ${x.textContent?.slice(0, 40)}`)
  })
  expect(mal, donde).toEqual([])
}
async function fotos(win: Page, nombre: string) {
  for (const [width, height] of [
    [1440, 900],
    [1024, 640],
  ] as const) {
    await win.setViewportSize({ width, height })
    await win.waitForTimeout(150)
    await win.screenshot({ path: `${FOTOS}/${nombre}-${width}.png` })
    await nadaCortado(win, `${nombre} en ${width}`)
  }
  await win.setViewportSize({ width: 1440, height: 900 })
}
/** Deja un pedido esperando hasta que se lo suelte, para ver lo que se ve mientras tanto. */
function frenar(cual: RegExp): () => void {
  let soltar = () => {}
  const espera = new Promise<void>((r) => {
    soltar = r
  })
  github.antes = (p) => (cual.test(p) ? espera : undefined)
  return () => {
    github.antes = () => {}
    soltar()
  }
}

test('en una PC que no publica, el botón no está', async () => {
  const { win } = await abrir('otra', false)
  await win.waitForTimeout(500)
  await expect(win.getByRole('button', { name: 'Publicar', exact: true })).toHaveCount(0)
})

test('Publicar en sus diez estados, con el teclado, y otra copia que se pone al día sola', async () => {
  test.setTimeout(240_000)
  const { app, win } = await abrir('una', true)
  const vista = win.getByRole('region', { name: 'Publicar la biblioteca' })
  const pie = win.locator('.bi-pie')
  const abrirla = win.getByRole('button', { name: 'Publicar', exact: true })
  const boton = pie.getByRole('button', { name: /^(?:Publicar|Volver a intentar)$/ })
  await expect(abrirla).toBeVisible()
  await fotos(win, '00-la-lista')

  // Repasando, la primera vez.
  let soltar = frenar(/^GET .*latest\/download/)
  await abrirla.focus()
  await win.keyboard.press('Enter')
  await expect(vista).toBeVisible()
  soltar()
  soltar = frenar(/^GET .*latest\/download/)
  await expect(vista).toContainText(/Mirando qué cambió|Repasando/)
  soltar()
  await expect(vista).toContainText('Nada privado', { timeout: 30_000 })
  await expect(vista).toContainText('Todavía no la publicaste: sale entera, con sus')
  await expect(pie).toContainText('Es la primera vez.')
  await expect(win.locator(':focus')).toHaveText('Biblioteca')
  await fotos(win, '01-la-primera-vez')
  expect(github.cambios).toEqual([])

  // Subiendo.
  soltar = frenar(/^POST /)
  await boton.focus()
  await win.keyboard.press('Enter')
  await expect(pie).toContainText('Subiendo la biblioteca…')
  await expect(boton).toBeDisabled()
  await fotos(win, '02-subiendo')
  soltar()
  await expect(vista).toContainText('La biblioteca está publicada', { timeout: 30_000 })
  await expect(win.locator(':focus')).toContainText('La biblioteca está publicada')
  await fotos(win, '03-publicada')
  expect(github.ultima.archivos.map((a) => a.name).sort()).toEqual(['biblioteca.json', 'biblioteca.zip'])

  // Sin nada nuevo.
  await win.keyboard.press('Escape')
  await expect(abrirla).toBeVisible()
  await abrirla.click()
  await expect(vista).toContainText('No hay nada nuevo para publicar')
  await expect(boton).toHaveCount(0)
  await fotos(win, '04-nada-nuevo')

  // Otra copia la baja al abrir; lo que se publique después, sin reiniciarla, se prueba en pl30-biblioteca-publicar.
  const ENTRADA = 'juegos/zz-viento.md'
  const sonido = 'juegos/sonidos-realistas.md'
  const [titulo] = (await leer(sonido)).split('\n')
  await comoLaIa(
    app,
    {
      entrada: ENTRADA,
      texto: entrada('Banderas y humo', 'Todo sigue al mismo viento.'),
      porque: 'faltaba',
      huella: null,
    },
    'Beta',
  ).catch(async () => {
    // Si pide revisar las parecidas, se escribe a mano.
    await poner(ENTRADA, entrada('Banderas y humo', 'Todo sigue al mismo viento.'))
  })
  await corregir(
    app,
    'juegos/mapas.md',
    '## Dónde buscar más',
    'Un camino siempre se ve desde el anterior.\n\n## Dónde buscar más',
  )
  await poner(sonido, (await leer(sonido)).replace(`${titulo}`, `${titulo} y lejanos`))
  await expect(vista.getByRole('region', { name: 'Nuevas' })).toContainText('Banderas y humo')
  await expect(vista.getByRole('region', { name: 'Corregidas' })).toContainText('la IA de Alfa')
  await expect(vista).toContainText('Nada privado', { timeout: 30_000 })
  await expect(pie).toContainText('3 entradas cambiaron desde la última vez, hoy.')
  await fotos(win, '05-listo')
  await vista.getByRole('button', { name: 'Ver qué cambió en Banderas y humo' }).click()
  await expect(vista).toContainText('Todo sigue al mismo viento.')
  await vista.getByRole('button', { name: /^Ver qué cambió en .*mapa/i }).click()
  await expect(vista).toContainText('Un camino siempre se ve desde el anterior.')
  await fotos(win, '06-que-cambio')

  // Repasando, con lo que cambió a la vista.
  soltar = frenar(/^GET .*latest\/download/)
  await poner(ENTRADA, entrada('Banderas y humo', 'Como en Zafiro Nublado.\n\nVer `juegos/no-esta.md`.'))
  await expect(vista).toContainText(/Repasando \d+ entradas…/)
  await expect(pie).toContainText('Publicar se prende cuando termine el repaso.')
  await expect(boton).toBeDisabled()
  await fotos(win, '07-repasando')
  soltar()

  // Frenado: dice en qué entrada, qué y en qué línea.
  await expect(vista).toContainText('No se puede publicar todavía', { timeout: 30_000 })
  await expect(boton).toBeDisabled()
  const frena = vista.getByRole('region', { name: 'Lo que frena' })
  await expect(frena).toContainText('Dice el nombre de uno de tus proyectos, en la línea 10')
  await expect(frena).toContainText('Como en Zafiro Nublado.')
  await expect(frena).toContainText('juegos/no-esta.md, que no existe')
  await expect(pie).toContainText('Corrige la entrada que frena y repasa de nuevo.')
  await fotos(win, '08-frena')
  await frena.getByRole('button', { name: 'Abrir la entrada Banderas y humo' }).click()
  await expect(win.locator('.bi-titulo')).toContainText('Banderas y humo')
  await win.locator('.bi-volver').click()
  await expect(vista).toContainText('No se puede publicar todavía', { timeout: 30_000 })

  // El pedido queda citado, sin enviar y sin el dato.
  await vista.getByRole('button', { name: 'Pedir a la IA que lo corrija' }).click()
  await expect(vista).toContainText('El pedido está en el chat, sin enviar')
  const chat = win.getByRole('complementary', { name: 'Chat de Skills' })
  await expect(chat).toContainText('Corregir lo que frena')
  await expect(chat).toContainText('1 entrada')
  await expect(chat).not.toContainText('Zafiro')
  await fotos(win, '09-con-el-pedido')
  expect(github.cambios).toHaveLength(4)

  // Con el teclado, el foco no se pierde: Escape sigue volviendo.
  await pie.getByRole('button', { name: 'Repasar de nuevo' }).focus()
  await win.keyboard.press('Enter')
  await expect(vista).toContainText('No se puede publicar todavía', { timeout: 30_000 })
  await win.keyboard.press('Escape')
  await expect(abrirla).toBeVisible()
  await abrirla.click()

  // Corregido a mano: se repasa solo, y el pedido que no se envió se va.
  await poner(ENTRADA, entrada('Banderas y humo', 'Todo sigue al mismo viento.'))
  await expect(boton).toBeEnabled({ timeout: 30_000 })
  await expect(chat).not.toContainText('Corregir lo que frena')

  // Con muchos cambios.
  for (let i = 0; i < 31; i++)
    await poner(
      `juegos/zz-guia-${String(i).padStart(2, '0')}.md`,
      entrada(`Guía de juegos ${i}`, 'Un texto.'),
    )
  await expect(vista.getByRole('button', { name: 'Mostrar 22 más' })).toBeVisible({ timeout: 30_000 })
  await expect(boton).toBeEnabled({ timeout: 30_000 })
  await fotos(win, '10-muchos')
  await vista.getByRole('button', { name: 'Mostrar 22 más' }).click()
  await expect(vista.getByRole('region', { name: 'Nuevas' }).locator('.bi-renglon')).toHaveCount(32)
  for (let i = 0; i < 31; i++)
    await unlink(join(carpetaDe('una'), `juegos/zz-guia-${String(i).padStart(2, '0')}.md`))
  await expect(pie).toContainText('3 entradas cambiaron', { timeout: 30_000 })
  await expect(boton).toBeEnabled({ timeout: 30_000 })

  // Se corta la subida: se dice, y volver a intentar la termina.
  github.cortar = (p) => p.startsWith('POST ')
  await boton.click()
  await expect(vista).toContainText('No se pudo subir', { timeout: 30_000 })
  await expect(vista).toContainText('En internet sigue la versión de hoy y aquí no se perdió nada.')
  await fotos(win, '11-no-se-pudo')
  github.cortar = () => false
  await boton.click()
  await expect(vista).toContainText('La biblioteca está publicada', { timeout: 30_000 })
  await vista.getByRole('button', { name: 'Volver a la Biblioteca' }).click()
  await expect(win.locator('.bi-fila').first()).toBeVisible()
  await expect(win.getByRole('button', { name: 'Publicar', exact: true })).toBeFocused()

  // Otra copia: se abre con lo que trae la app y se pone al día sola, sin reiniciar.
  const otra = await abrir('otra', false)
  await expect(otra.win.locator('.bi-fila', { hasText: 'Banderas y humo' })).toBeVisible({ timeout: 30_000 })
  await expect(otra.win.getByRole('button', { name: 'Publicar', exact: true })).toHaveCount(0)
  await expect(otra.win.getByRole('region', { name: 'Cambios' })).toContainText(
    'Llegaron con la biblioteca publicada',
  )
  await fotos(otra.win, '12-otra-copia')
  expect(await readFile(join(carpetaDe('otra'), 'juegos/mapas.md'), 'utf8')).toBe(
    await leer('juegos/mapas.md'),
  )
})

test('dentro de un proyecto, el pedido queda en la conversación de ese proyecto', async () => {
  const { win } = await abrir('una', true)
  await poner('juegos/zz-mala.md', entrada('Una mala', 'Ver `juegos/no-esta.md`.'))
  await win.keyboard.press('Control+1')
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await win
    .getByRole('button', { name: /^Biblioteca/ })
    .first()
    .click()
  await win.getByRole('button', { name: 'Publicar', exact: true }).click()
  const vista = win.getByRole('region', { name: 'Publicar la biblioteca' })
  await vista.getByRole('button', { name: 'Pedir a la IA que lo corrija' }).click({ timeout: 30_000 })
  await expect(win.locator('.chat')).toContainText('Corregir lo que frena')
  await fotos(win, '13-en-un-proyecto')
  // Sacarlo del chat vuelve a ofrecerlo.
  await win
    .locator('.chat')
    .getByRole('button', { name: /^(?:Sacar|Quitar)/ })
    .first()
    .click()
  await expect(vista.getByRole('button', { name: 'Pedir a la IA que lo corrija' })).toBeVisible()
})
