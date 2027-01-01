// T-318 con la app abierta y el motor falso (ux-biblioteca.md › BI-3): un estilo o un movimiento en grande, y mencionar
// uno o varios en el chat del proyecto abierto o, desde el inicio, en el que se elija. Nada se envía solo.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'
import { armarCarpetaClaude } from '../muestras/carpeta-claude'

let base: string
let app: ElectronApplication | null = null
let win: Page

test.beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-e2e-t318-'))
  const raiz = join(base, 'PROYECTOS')
  await armarCarpetaClaude(join(base, '.claude'), join(raiz, '.iridium', 'Skills'), join(base, 'afuera'))
  const proyectos: [string, object][] = [
    ['Alfa', {}],
    ['Beta', {}],
    ['Gamma', { archivado: true }],
  ]
  for (const [nombre, mas] of proyectos) {
    await mkdir(join(raiz, nombre), { recursive: true })
    await writeFile(
      join(raiz, nombre, '.proyecto.json'),
      JSON.stringify({ version: 1, estado: 'en-desarrollo', ...mas }),
    )
  }
  await mkdir(join(base, 'datos'), { recursive: true })
  await writeFile(join(base, 'datos', 'config.json'), JSON.stringify({ version: 1, raiz }))
  const env = {
    ...process.env,
    IRIDIUM_DATOS: join(base, 'datos'),
    IRIDIUM_CLAUDE: join(base, '.claude'),
    IRIDIUM_BIBLIOTECA: resolve('tests/muestras/biblioteca'),
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_FALSO_PASO_MS: '60',
    IRIDIUM_REVISION: 'no',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  app = await electron.launch({ args: ['.'], env })
  win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  await win.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible()
})

test.afterEach(async () => {
  await cerrarAbiertas()
  await app?.close()
  app = null
  await rm(base, { recursive: true, force: true, maxRetries: 5 })
})

const ESTILOS = 'Estilos para empezar una dirección'
const MOVIMIENTOS = 'Movimientos que dicen algo'
const chat = () => win.getByRole('complementary', { name: 'Conversación' })
/** Lo citado sin enviar: la ficha de un mensaje enviado no cuenta. */
const citados = () => chat().locator('.citado:not(.mensaje-yo *)')
const grande = (nombre: string) => win.getByRole('region', { name: `${nombre}, en grande` })
const verGrande = (nombre: string) => win.getByRole('button', { name: `${nombre}: ver en grande` })
const foto = (nombre: string) => win.screenshot({ path: `test-results/t318-${nombre}.png` })

async function enAlfa(entrada: string) {
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await win
    .getByRole('navigation', { name: 'Secciones del proyecto' })
    .getByRole('button', { name: 'Biblioteca' })
    .click()
  await win.locator('.bi-fila', { hasText: entrada }).click()
}

/** Cuántas animaciones corren en la muestra grande. */
const enMarcha = () =>
  win
    .locator('.bi-grande .bi-lamina')
    .evaluate((l) => l.shadowRoot?.getAnimations().filter((a) => a.playState === 'running').length ?? 0)

/** Lo que se sale de la muestra, de la vista o del renglón. */
const cortado = () =>
  win.locator('.bi-grande').evaluate((g) => {
    const cuerpo = g.querySelector('.bi-cuerpo') as HTMLElement
    const lamina = g.querySelector('.bi-lamina') as HTMLElement
    const caja = lamina.getBoundingClientRect()
    const mal = cuerpo.scrollWidth > cuerpo.clientWidth ? ['la vista'] : []
    for (const x of lamina.shadowRoot?.querySelectorAll('.pantalla *') ?? []) {
      const r = x.getBoundingClientRect()
      const panel = x.closest('.panel')?.getBoundingClientRect() ?? caja
      if (r.width && (r.right > panel.right + 1 || r.bottom > panel.bottom + 1 || r.bottom > caja.bottom))
        mal.push(x.className || x.tagName)
      if (x.tagName === 'B' && x.scrollWidth > x.clientWidth) mal.push(x.textContent ?? '')
    }
    return mal
  })

test('en el proyecto: ver en grande, mencionar dos, quitar una y enviar con lo escrito', async () => {
  await enAlfa(ESTILOS)
  const cuadro = win.getByLabel('Mensaje para la IA')
  await cuadro.fill('Algo así, pero claro.')
  await verGrande('Papel y tinta').click()
  await expect(grande('Papel y tinta')).toContainText('3 de 4')
  await foto('grande')
  await win.getByRole('button', { name: 'Mencionar en el chat' }).click()
  await expect(citados()).toHaveCount(1)
  // Como con todo lo citado, el cursor va al chat.
  await expect(cuadro).toBeFocused()
  await win.getByRole('button', { name: 'Siguiente' }).click()
  await win.getByRole('button', { name: 'Mencionar en el chat' }).click()
  await win.getByRole('button', { name: 'Siguiente' }).click()
  await win.getByRole('button', { name: 'Mencionar en el chat' }).click()
  await expect(citados()).toHaveText([/Papel y tinta/, /Consola de película/, /Negro de instrumento/])
  await foto('varios')
  // Una se quita en el chat y la que se ve, desde acá.
  await chat().getByRole('button', { name: 'Quitar la cita Consola de película' }).click()
  await win.getByRole('button', { name: 'Quitar del chat' }).click()
  await expect(citados()).toHaveText([/Papel y tinta/])
  await expect(win.getByRole('button', { name: 'Mencionar en el chat' })).toBeVisible()
  await expect(cuadro).toHaveValue('Algo así, pero claro.')
  await expect(chat().locator('.mensaje-yo')).toHaveCount(0)

  await cuadro.focus()
  await win.keyboard.press('Enter')
  const mio = chat().locator('.mensaje-yo')
  await expect(mio).toHaveCount(1)
  await expect(mio).toContainText('Papel y tinta')
  await expect(mio).toContainText('Algo así, pero claro.')
  await expect(mio).not.toContainText('Consola')
  await expect(citados()).toHaveCount(0)
  await expect(win.getByRole('button', { name: 'Mencionar en el chat' })).toBeVisible()
  // Con el turno a medias, cerrar la app pregunta antes.
  await expect(chat().getByText('Listo: dejé el estado al día.')).toBeVisible()
})

test('con el teclado: abrir, pasar, mencionar dos seguidas y volver a la misma muestra', async () => {
  await enAlfa(ESTILOS)
  const cuerpo = win.locator('.bi-cuerpo')
  await cuerpo.evaluate((c) => {
    c.scrollTop = 60
  })
  await verGrande('Negro de instrumento').focus()
  const lugar = await cuerpo.evaluate((c) => c.scrollTop)
  await win.keyboard.press('Enter')
  await expect(grande('Negro de instrumento')).toBeVisible()
  await expect(win.locator('.bi-grande .bi-volver')).toBeFocused()
  await win.keyboard.press('ArrowLeft')
  await expect(grande('Consola de película')).toContainText('4 de 4')
  await win.keyboard.press('ArrowRight')
  await win.keyboard.press('ArrowRight')
  await expect(grande('Vidrio esmerilado')).toBeVisible()
  const boton = win.locator('.bi-mencionar .boton')
  await boton.focus()
  await win.keyboard.press('Enter')
  await expect(citados()).toHaveCount(1)
  await expect(boton).toBeFocused()
  await win.keyboard.press('ArrowRight')
  await expect(grande('Papel y tinta')).toBeVisible()
  // El foco sigue en el botón: → y Enter alcanzan para mencionar otra.
  await expect(boton).toBeFocused()
  await win.keyboard.press('Enter')
  await expect(citados()).toHaveText([/Vidrio esmerilado/, /Papel y tinta/])
  await expect(boton).toBeFocused()
  await win.keyboard.press('Escape')
  await expect(win.locator('.bi-grande')).toHaveCount(0)
  await expect(verGrande('Papel y tinta')).toBeFocused()
  expect(await cuerpo.evaluate((c) => c.scrollTop)).toBe(lugar)
})

test('desde el inicio: se elige el proyecto, puede ser más de uno, y lo escrito ahí sigue', async () => {
  await win.locator('.tarjeta', { hasText: 'Beta' }).click()
  await win.getByLabel('Mensaje para la IA').fill('Ya había escrito esto.')
  await win.keyboard.press('Control+4')
  await win.locator('.bi-fila', { hasText: MOVIMIENTOS }).click()
  await verGrande('Pulso').click()
  const elegir = win.getByRole('button', { name: 'Mencionar en un proyecto' })
  await elegir.focus()
  await win.keyboard.press('Enter')
  const opciones = win.getByRole('menuitemcheckbox')
  await expect(opciones).toHaveText(['Alfa', 'Beta'])
  await win.getByRole('menu').evaluate((m) => Promise.all(m.getAnimations().map((x) => x.finished)))
  await foto('elegir')
  // Escape cierra la lista y nada más.
  await win.keyboard.press('Escape')
  await expect(opciones).toHaveCount(0)
  await expect(grande('Pulso')).toBeVisible()
  await win.keyboard.press('Enter')
  await win.keyboard.press('ArrowDown')
  await win.keyboard.press('Enter')
  await expect(win.locator('.bi-mencionado')).toHaveText('Sin enviar, en el chat de:Beta')
  await win.keyboard.press('ArrowRight')
  await expect(grande('Brillo')).toBeVisible()
  for (const nombre of ['Alfa', 'Beta']) {
    await elegir.click()
    await opciones.filter({ hasText: nombre }).click()
  }
  await expect(win.locator('.bi-mencionado .bi-enlace')).toHaveText(['Alfa', 'Beta'])
  await foto('en-dos')
  // Elegirlo otra vez lo saca de ese.
  await elegir.click()
  await opciones.filter({ hasText: 'Alfa' }).click()
  await expect(win.locator('.bi-mencionado .bi-enlace')).toHaveText(['Beta'])
  await win.locator('.bi-mencionado').getByRole('button', { name: 'Beta' }).click()
  await expect(citados()).toHaveText([/Pulso/, /Brillo/])
  await expect(win.getByLabel('Mensaje para la IA')).toHaveValue('Ya había escrito esto.')
  await expect(chat().locator('.mensaje-yo')).toHaveCount(0)
  await foto('chat-elegido')
})

test('un movimiento en grande se mueve; con menos movimiento de Windows empieza quieto', async () => {
  await enAlfa(MOVIMIENTOS)
  await verGrande('Datos que corren').click()
  await expect.poll(enMarcha).toBeGreaterThan(0)
  await foto('movimiento')
  await win.emulateMedia({ reducedMotion: 'reduce' })
  await expect.poll(enMarcha).toBe(0)
  await win.getByRole('button', { name: 'Verlo con movimiento' }).click()
  await expect.poll(enMarcha).toBeGreaterThan(0)
})

test('en el ancho mínimo y al 150 %, cada estilo en grande entra entero', async () => {
  await enAlfa(ESTILOS)
  await verGrande('Negro de instrumento').click()
  for (const [ancho, alto, zoom] of [
    [1440, 900, 1],
    [1024, 640, 1],
    [683, 467, 1.5],
  ] as const) {
    await win.setViewportSize({ width: ancho, height: alto })
    await win.addStyleTag({
      content: `html, body, #root { min-width: 0 !important } :root { --zoom: ${zoom} }`,
    })
    for (let i = 0; i < 4; i++) {
      expect(await cortado(), `${ancho} px, ${i}`).toEqual([])
      if (ancho === 1024) await foto(`1024-${i}`)
      await win.getByRole('button', { name: 'Siguiente' }).click()
    }
  }
  await expect(win.getByRole('button', { name: 'Mencionar en el chat' })).toBeInViewport()
})

test('en la ventana mínima, el nombre de cada mención se lee entero en el chat', async () => {
  await win.setViewportSize({ width: 1024, height: 640 })
  await enAlfa(ESTILOS)
  for (const [entrada, primera, cuantas] of [
    [ESTILOS, 'Negro de instrumento', 4],
    [MOVIMIENTOS, 'Pulso', 6],
  ] as const) {
    if (entrada === MOVIMIENTOS) await win.locator('.bi-fila', { hasText: entrada }).click()
    await verGrande(primera).click()
    for (let i = 0; i < cuantas; i++) {
      await win.getByRole('button', { name: 'Mencionar en el chat' }).click()
      await win.getByRole('button', { name: 'Siguiente' }).click()
    }
    await win.keyboard.press('Escape')
    await win.keyboard.press('Escape')
  }
  await expect(citados()).toHaveCount(10)
  const cortados = await citados().evaluateAll((fichas) =>
    fichas
      .filter((f) =>
        [f, ...f.querySelectorAll('*')].some((x) => x.scrollWidth > x.clientWidth && x.clientWidth > 0),
      )
      .map((f) => f.textContent),
  )
  expect(cortados).toEqual([])
  // Con las diez y mucho escrito, la última se ve y el cuadro con Enviar entra en la ventana.
  await expect(citados().last()).toBeInViewport({ ratio: 1 })
  await win.getByLabel('Mensaje para la IA').fill('un renglón\n'.repeat(12))
  const pie = await chat()
    .locator('.compositor')
    .evaluate((c) => ({
      fin: c.getBoundingClientRect().bottom,
      zona: c.closest('aside')?.getBoundingClientRect().bottom,
    }))
  expect(pie.fin).toBeLessThanOrEqual(pie.zona ?? 0)
  await foto('menciones-1024')
})
