// DI-I4 con la app abierta y el motor falso: las versiones de una maqueta (DS-5, DS-9, DS-12) sobre la muestra
// `tests/muestras/diseno` — el lienzo dice cuántas tiene, la grande las pone lado a lado, una versión se agranda (en el
// `webview`, para comentarla) y vuelve, Quedarme con esta la vuelve la maqueta con lo de antes en la papelera, y Otra
// Tres opciones quedan citadas en la conversación (D-196) y muestran su lugar mientras la IA las escribe; las tres se ven
// del mismo tamaño, con la de hoy a pedido, Mezclar dos, Más como esta y las anteriores (DI-I5, D-363).
import { cp, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

let base: string
let raiz: string
let datos: string
let papelera: string
let abierta: ElectronApplication | null = null

const ficha = JSON.stringify({
  version: 1,
  descripcion: 'Un proyecto',
  estado: 'en-desarrollo',
  etiquetas: [],
  icono: null,
  archivado: false,
  reemplazadoPor: null,
})
const estado =
  '# Estado del proyecto\n\n**Última actualización:** 2026-11-25\n\n## Hito actual\n6 — UI — en curso\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nSeguir.\n'

/** Una versión de la lista, como la escribiría la IA: las hojas a dos carpetas y la frase en su `<meta>`. */
const version = (titulo: string, frase: string) => `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><title>${titulo}</title>
<meta name="descripcion" content="${frase}">
<link rel="stylesheet" href="../../tokens.css"><link rel="stylesheet" href="../../piezas.css"></head>
<body>
<header class="cabecera"><strong>Notas</strong> <a class="boton" id="abrir" href="../../pantallas/nota.html">Abrir</a></header>
<div class="tarjeta" style="padding: 48px">Comprar pan <div class="segundo">hoy</div></div>
<div class="tarjeta" style="padding: 48px">Llamar a Beta <div class="segundo">ayer</div></div>
</body></html>
`

/** Una opción de una tanda (DI-I5): su nombre y por qué apuesta. */
const opcion = (nombre: string, apuesta: string) =>
  version(nombre, nombre).replace('<link', `<meta name="apuesta" content="${apuesta}">\n<link`)

/** Lo que hay en la papelera de Diseño (T-260), en los datos de Iridium: de dónde salió cada cosa. */
async function enPapelera(): Promise<string[]> {
  const t = await readFile(join(datos, 'papelera-diseno', 'indice.json'), 'utf8').catch(
    () => '{"entradas":[]}',
  )
  return (JSON.parse(t) as { entradas: { archivo: string }[] }).entradas.map((e) => e.archivo).sort()
}

async function abrir(): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_FALSO_PASO_MS: '60',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_PAPELERA: papelera,
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  abierta = app
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return { app, win }
}

/** Corre algo en la página de la maqueta grande (el `webview`), desde el proceso principal. */
function enLaGrande<T>(app: ElectronApplication, js: string): Promise<T> {
  return app.evaluate(async ({ webContents }, codigo) => {
    const w = webContents.getAllWebContents().find((x) => x.getType() === 'webview')
    if (!w) throw new Error('No hay webview')
    return w.executeJavaScript(codigo)
  }, js) as Promise<T>
}

async function entrarADiseno(win: Page) {
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await win
    .getByRole('navigation', { name: 'Secciones del proyecto' })
    .getByRole('button', { name: 'Diseño' })
    .click()
  return win.locator('[data-seccion="diseno"]')
}

const alfa = (...p: string[]) => join(raiz, 'Alfa', 'docs', 'diseno', ...p)

test.beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-e2e-di4-'))
  raiz = join(base, 'PROYECTOS')
  datos = join(base, 'datos')
  papelera = join(base, 'papelera')
  await cp(join(import.meta.dirname, '..', 'muestras', 'diseno'), join(raiz, 'Alfa'), { recursive: true })
  await writeFile(join(raiz, 'Alfa', '.proyecto.json'), ficha)
  await writeFile(join(raiz, 'Alfa', 'docs', 'estado.md'), estado)
  await mkdir(alfa('versiones', 'lista'), { recursive: true })
  await writeFile(
    alfa('versiones', 'lista', 'b.html'),
    version('Lista en tarjetas', 'la lista como tarjetas grandes'),
  )
  await mkdir(datos, { recursive: true })
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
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

test('lado a lado: el lienzo las cuenta, se agranda una versión y Quedarme con esta la vuelve la maqueta', async () => {
  const { app, win } = await abrir()
  const diseno = await entrarADiseno(win)
  const mini = diseno.locator('.di-mini[data-archivo="pantallas/lista.html"]')
  await expect(mini.locator('.di-nversiones')).toHaveText('1 opción')
  await mini.click()
  const titulo = diseno.locator('.di-grande-t')
  await expect(titulo).toHaveText('Lista · 1 de 3')
  await diseno.getByRole('button', { name: 'Opciones · 1' }).click()

  // La de hoy y la versión B, vivas y con su frase.
  await expect(titulo).toHaveText('Lista · 1 opción')
  const hoy = diseno.getByRole('region', { name: 'Hoy' })
  const b = diseno.getByRole('region', { name: 'Opción B' })
  await expect(hoy.locator('.di-apuesta')).toHaveText('La maqueta como está')
  await expect(b.locator('.di-version-frase')).toHaveText('la lista como tarjetas grandes')
  const marco = (archivo: string) => win.frames().find((f) => f.url().includes(archivo))
  await expect.poll(() => marco('versiones/lista/b.html')?.title()).toBe('Lista en tarjetas')
  await expect.poll(() => marco('pantallas/lista.html')?.title()).toBe('Lista')
  // Lado a lado, con el mismo ancho.
  const [ah, ab] = await Promise.all([hoy.boundingBox(), b.boundingBox()])
  expect(ah && ab && ab.x > ah.x + ah.width - 1).toBe(true)
  expect(Math.abs((ah?.width ?? 0) - (ab?.width ?? 0))).toBeLessThan(2)
  await win.screenshot({ path: 'test-results/di4-lado-a-lado.png' })

  // Agrandar la versión la pasa al webview (para usarla y comentarla); las flechas van entre la de hoy y ella.
  await b.getByRole('button', { name: 'Agrandar' }).click()
  await expect(titulo).toHaveText('Lista · versión B · 2 de 2')
  await expect.poll(() => enLaGrande<string>(app, 'document.title').catch(() => '')).toBe('Lista en tarjetas')
  await win.screenshot({ path: 'test-results/di4-version-grande.png' })
  await win.keyboard.press('ArrowRight')
  await expect(titulo).toHaveText('Lista · 1 de 2')
  // Esc vuelve a las versiones, no al lienzo.
  await win.keyboard.press('Escape')
  await expect(diseno.getByRole('region', { name: 'Opción B' })).toBeVisible()

  // Quedarme con esta: el cuadro dice qué pasa; la versión pasa a ser la maqueta y anda desde su carpeta.
  await b.getByRole('button', { name: 'Quedarme con esta' }).click()
  const cuadro = win.getByRole('dialog', { name: 'Quedarme con la versión B' })
  await expect(cuadro).toContainText('pasa a ser la maqueta «Lista»')
  await expect(cuadro).toContainText('papelera de Diseño')
  await win.screenshot({ path: 'test-results/di4-quedarme.png' })
  await cuadro.getByRole('button', { name: 'Quedarme con esta' }).click()
  await expect(titulo).toHaveText('Lista · 1 de 3')
  await expect(diseno.getByRole('button', { name: /^Opciones/ })).toHaveCount(0)
  await expect.poll(() => enLaGrande<string>(app, 'document.title').catch(() => '')).toBe('Lista en tarjetas')
  // Sus hojas cargan: el fondo negro de los tokens.
  expect(await enLaGrande<string>(app, 'getComputedStyle(document.body).backgroundColor')).toBe(
    'rgb(0, 0, 0)',
  )
  const ahora = await readFile(alfa('pantallas', 'lista.html'), 'utf8')
  expect(ahora).toContain('href="../tokens.css"')
  expect(ahora).toContain('href="nota.html"')
  expect(ahora).not.toContain('descripcion')
  // Lo de antes, en la papelera de Diseño (T-260): la maqueta vieja y cada versión que no se eligió.
  // La elegida no: ya es la maqueta (lo comprobó el evaluador, `evidencia/T-260.md`).
  expect(await enPapelera()).toEqual(['pantallas/lista.html'])
  expect(await readdir(papelera).catch(() => [])).toEqual([])
  await win.keyboard.press('Escape')
  await expect(mini.locator('.di-nversiones')).toHaveCount(0)
  // Recuperar la de antes: vuelve como una versión, para mirarla lado a lado.
  await diseno.getByRole('button', { name: 'Papelera · 1' }).click()
  await expect(win.getByRole('menuitem', { name: /Maqueta de antes/ })).toContainText('se borra en 30 días')
  await win.waitForTimeout(400)
  await win.screenshot({ path: 'test-results/t260-papelera.png' })
  await win.getByRole('menuitem', { name: /Maqueta de antes/ }).click()
  await expect(diseno.getByText(/como la versión [A-Z]: mírala lado a lado/)).toBeVisible()
  await expect(mini.locator('.di-nversiones')).toHaveCount(1)
  await expect(diseno.getByRole('button', { name: /^Papelera/ })).toHaveCount(0)
  expect(await enPapelera()).toEqual([])
  await app.close()
})

test('Tres opciones: quedan citadas en la conversación, su lugar mientras la IA escribe y cada una cuando llega', async () => {
  const { app, win } = await abrir()
  const diseno = await entrarADiseno(win)
  await diseno.locator('.di-mini[data-archivo="pantallas/nota.html"]').click()
  await expect(diseno.locator('.di-grande-t')).toHaveText('Nota abierta · 2 de 3')
  await expect(diseno.getByRole('button', { name: /^Opciones/ })).toHaveCount(0)
  await expect(diseno.getByRole('button', { name: 'Otra versión' })).toHaveCount(0)
  // D-196 (Q-295): sin cuadro propio; el pedido queda citado arriba del campo de la conversación, sin mandar.
  await diseno.getByRole('button', { name: 'Tres opciones' }).click()
  await expect(win.getByRole('dialog')).toHaveCount(0)
  const cita = win.locator('.compositor .citado')
  await expect(cita).toHaveCount(1)
  await expect(cita).toContainText('Tres opciones Nota abierta')
  const lugares = ['A', 'B', 'C'].map((l) => diseno.getByRole('region', { name: `Opción ${l}` }))
  for (const l of lugares) {
    await expect(l).toContainText('Opción nueva')
    await expect(l).toContainText('Citada en la conversación')
  }
  // Con menos de tres opciones para mirar (las que se escriben no cuentan), la de hoy se ve a la izquierda.
  await expect(diseno.getByRole('region', { name: 'Hoy' })).toBeVisible()
  await expect(win.locator('.hilo .turno')).toHaveCount(0)
  await win.screenshot({ path: 'test-results/di5-tres-citadas.png' })
  // Lo que se quiere ver lo escribe el usuario en la conversación, con la cita.
  const campo = win.getByRole('textbox', { name: 'Mensaje para la IA' })
  await campo.fill('que se vea qué toca hoy')
  await campo.press('Enter')
  await expect(cita).toHaveCount(0)

  // Mandada: el lugar de cada opción mientras la IA trabaja; el pedido llegó a la conversación.
  await expect(lugares[0] as ReturnType<typeof diseno.getByRole>).toContainText(
    'La IA está escribiendo la opción…',
  )
  await expect(win.locator('.hilo .turno.usuario .ficha.citado')).toHaveCount(1, { timeout: 10_000 })
  // El motor falso no las escribe: al terminar su turno, se dice cuáles faltan.
  await expect(win.getByRole('button', { name: 'Detener' })).toHaveCount(0, { timeout: 20_000 })
  await expect(diseno.getByText('La IA terminó sin escribir las opciones A, B, C')).toBeVisible()
  // Cuando aparecen (las escribe la IA en otro turno), cada una se suma con su nombre y su apuesta.
  await mkdir(alfa('versiones', 'nota'), { recursive: true })
  await writeFile(
    alfa('versiones', 'nota', 'a.html'),
    opcion('Nota grande', 'Apuesta por la lectura: el texto manda'),
  )
  const a = diseno.getByRole('region', { name: 'Opción A' })
  await expect(a.locator('.di-version-frase')).toHaveText('Nota grande', { timeout: 10_000 })
  await expect(a.locator('.di-apuesta')).toHaveText('Apuesta por la lectura: el texto manda')
  await expect(diseno.getByText('La IA terminó sin escribir las opciones B, C')).toBeVisible()
  await writeFile(
    alfa('versiones', 'nota', 'b.html'),
    opcion('Nota en dos columnas', 'Apuesta por la disposición'),
  )
  await writeFile(alfa('versiones', 'nota', 'c.html'), opcion('Nota compacta', 'Apuesta por la densidad'))
  await expect(diseno.getByRole('region', { name: 'Opción C' }).locator('.di-apuesta')).toHaveText(
    'Apuesta por la densidad',
    { timeout: 10_000 },
  )
  await expect(diseno.getByText('La IA terminó sin escribir')).toHaveCount(0)
  // Guardar para después: vuelve a la grande y las opciones quedan.
  await diseno.getByRole('button', { name: 'Guardar para después' }).click()
  await expect(diseno.locator('.di-grande-t')).toHaveText('Nota abierta · 2 de 3')
  await expect(diseno.getByRole('button', { name: 'Opciones · 3' })).toBeVisible()
  expect(await readdir(alfa('versiones', 'nota'))).toEqual(['a.html', 'b.html', 'c.html'])
  await app.close()
})

test('tres del mismo tamaño: la de hoy a pedido, Mezclar dos, Más como esta y las anteriores', async () => {
  await mkdir(alfa('versiones', 'nota'), { recursive: true })
  await writeFile(alfa('versiones', 'nota', 'a.html'), opcion('Nota grande', 'Apuesta por la lectura'))
  await writeFile(alfa('versiones', 'nota', 'b.html'), opcion('Dos columnas', 'Apuesta por la disposición'))
  await writeFile(alfa('versiones', 'nota', 'c.html'), opcion('Compacta', 'Apuesta por la densidad'))
  const { app, win } = await abrir()
  const diseno = await entrarADiseno(win)
  await diseno.locator('.di-mini[data-archivo="pantallas/nota.html"]').click()
  await diseno.getByRole('button', { name: 'Opciones · 3' }).click()
  const titulo = diseno.locator('.di-grande-t')
  await expect(titulo).toHaveText('Nota abierta · 3 opciones')
  // Las tres, vivas, lado a lado y del mismo ancho; sin la de hoy (hay tres para mirar).
  const [oa, ob, oc] = ['A', 'B', 'C'].map((l) => diseno.getByRole('region', { name: `Opción ${l}` }))
  await expect(diseno.getByRole('region', { name: 'Hoy' })).toHaveCount(0)
  const marco = (archivo: string) => win.frames().find((f) => f.url().includes(archivo))
  await expect.poll(() => marco('versiones/nota/c.html')?.title()).toBe('Compacta')
  const cajas = await Promise.all(
    [oa, ob, oc].map((x) => (x as ReturnType<typeof diseno.getByRole>).boundingBox()),
  )
  const anchos = cajas.map((c) => c?.width ?? 0)
  expect(Math.max(...anchos) - Math.min(...anchos)).toBeLessThan(2)
  expect((cajas[1]?.x ?? 0) > (cajas[0]?.x ?? 0) && (cajas[2]?.x ?? 0) > (cajas[1]?.x ?? 0)).toBe(true)
  await win.screenshot({ path: 'test-results/di5-tres-opciones.png' })
  // La de hoy se suma a la izquierda.
  await diseno.getByRole('switch', { name: 'La de hoy' }).check()
  const hoy = diseno.getByRole('region', { name: 'Hoy' })
  await expect(hoy).toBeVisible()
  const [ch, ca] = await Promise.all([
    hoy.boundingBox(),
    (oa as ReturnType<typeof diseno.getByRole>).boundingBox(),
  ])
  expect((ch?.x ?? 0) < (ca?.x ?? 0)).toBe(true)
  await win.screenshot({ path: 'test-results/di5-con-hoy.png' })

  // Mezclar dos: cada par de las que se ven, también la de hoy; queda citado y espera una sola, la D.
  await diseno.getByRole('button', { name: 'Mezclar dos…' }).click()
  await expect(win.getByRole('menuitem')).toHaveCount(6)
  await win.screenshot({ path: 'test-results/di5-mezclar.png' })
  await win.getByRole('menuitem', { name: 'Mezclar la A y la C' }).click()
  const cita = win.locator('.compositor .citado')
  await expect(cita).toContainText('Mezclar dos Nota abierta')
  await expect(diseno.getByRole('region', { name: 'Opción D' })).toContainText('Opción nueva')
  // La tanda nueva se ve primero (B, C y el lugar de la D); Anteriores lleva a la A.
  await expect(titulo).toContainText('se ven B–D')
  await diseno.getByRole('button', { name: 'Anteriores' }).click()
  await expect(titulo).toContainText('se ven A')
  await diseno.getByRole('button', { name: 'Más nuevas' }).click()

  // Más como esta reemplaza la cita: otras tres a partir de la B, en D, E y F.
  await diseno
    .getByRole('region', { name: 'Opción B' })
    .getByRole('button', { name: 'Más como esta' })
    .click()
  await expect(cita).toHaveCount(1)
  await expect(cita).toContainText('Más como esta Nota abierta')
  for (const l of ['D', 'E', 'F'])
    await expect(diseno.getByRole('region', { name: `Opción ${l}` })).toBeVisible()
  await expect(titulo).toContainText('se ven D–F')
  await win.screenshot({ path: 'test-results/di5-mas-como-esta.png' })
  await app.close()
})
