// PR-I10 (T-401, D-491) con la app abierta y el motor falso: lo que dice cada `Muestra:`, junto a su casilla o su opción y
// con su nombre, y nada más; una pregunta de antes, como siempre; las instrucciones a la vista; el botón del script en el chat.
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

const ESTADO = `# Estado

## Preguntas abiertas
- **Q-1 — Prueba el buscador nuevo del catálogo**
  Tipo: prueba
  Contexto: la lista sale de \`evidencia/conica.svg\`.
  Muestra: \`scripts.md\` › Abrir el catálogo
  1. Escribe «lám».
  2. Borra letra por letra con Retroceso.
  - [ ] Con tres letras queda solo lo que buscas
    Muestra: Así tiene que quedar la lista: \`evidencia/lista.svg\` · Antes: \`evidencia/antes.svg\`
  - [ ] Se ve como la maqueta
    Muestra: \`diseno/pantallas/buscar.html\`
  - [ ] La de pie entra en el rincón
    Muestra: Lámpara de pie: \`evidencia/no-esta.png\` · Dañada: \`evidencia/danada.png\`
  - [ ] Cierra todo
    Muestra: \`scripts.md\` › Cerrar todo
- **Q-2 — ¿Qué pantalla lleva la lámpara de mesa?**
  Tipo: decisión
  Decide: la forma de la pantalla.
  Muestra: \`02-definicion.md\` › Alcance
  Contexto: las dos entran en el estante.
  Opciones:
  A) Cónica (recomendada: gasta menos) — alumbra solo la mesa
     Muestra: \`evidencia/conica.svg\`
  B) Redonda — alumbra parejo todo el cuarto, no como \`evidencia/antes.svg\`
     Muestra: \`evidencia/redonda.svg\`
- **Q-3 — ¿Seguimos con la versión larga?**
  Tipo: decisión
  Decide: si va.
  Contexto: ${'un contexto largo que no entra en tres renglones de la tarjeta porque cuenta cómo se llegó; '.repeat(6)}fin.
  Opciones:
  A) Sí (recomendada: está lista) — sigo
  B) No — la saco
- **Q-4 — Una prueba larga**
  Tipo: prueba
  Contexto: sigue estos pasos.
  Muestra: nada
${Array.from({ length: 12 }, (_, i) => `  ${i + 1}. Paso número ${i + 1}.`).join('\n')}
  - [ ] Anda
- **Q-5 — Una de antes, sin la línea**
  Tipo: prueba
  Contexto: mira \`evidencia/lista.svg\` con \`scripts.md\` › Cerrar todo.
  - [ ] Se ve como \`evidencia/antes.svg\`
- **Q-6 — Una de siete renglones**
  Tipo: prueba
  Contexto: sigue estos pasos.
  Muestra: nada
${Array.from({ length: 7 }, (_, i) => `  ${i + 1}. Paso número ${i + 1}.`).join('\n')}
  - [ ] Anda

## Próximo paso
Seguir.
`

const svg = (color: string, texto: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="800"><rect width="1280" height="800" fill="${color}"/><text x="60" y="160" font-size="96" fill="white">${texto}</text></svg>`

let raiz: string
let datos: string
test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  const docs = join(raiz, 'Alfa/docs')
  await mkdir(join(docs, 'evidencia'), { recursive: true })
  await mkdir(join(docs, 'diseno/pantallas'), { recursive: true })
  await writeFile(join(docs, 'estado.md'), ESTADO)
  await writeFile(
    join(docs, '02-definicion.md'),
    '# Definición\n\n## Alcance\nDos lámparas, sin regulador.\n',
  )
  await writeFile(
    join(docs, 'scripts.md'),
    '# Scripts\n\n## Abrir el catálogo\n**Ejecutar:** `echo catalogo-abierto`\n\n## Cerrar todo\n**Ejecutar:** `echo todo-cerrado`\n\n## Perdido\n**Abrir:** `no-esta`\n',
  )
  for (const [n, color] of Object.entries({
    lista: 'teal',
    antes: 'slategray',
    conica: 'indigo',
    redonda: 'sienna',
  }))
    await writeFile(join(docs, `evidencia/${n}.svg`), svg(color, n))
  await writeFile(join(docs, 'evidencia/danada.png'), 'no es una imagen')
  await writeFile(
    join(docs, 'diseno/pantallas/buscar.html'),
    '<!doctype html><body style="background:rgb(20,60,90);color:white"><h1>Buscar</h1>',
  )
})
test.afterEach(async () => {
  await cerrarAbiertas()
  for (const c of [raiz, datos])
    await rm(c, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

async function abrir(): Promise<Page> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_FALSO_PASO_MS: '40',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_OCULTA: '1',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const win = await (await electron.launch({ args: ['.'], env })).firstWindow()
  await win.setViewportSize({ width: 1440, height: 1100 })
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await win
    .getByRole('navigation', { name: 'Secciones del proyecto' })
    .getByRole('button', { name: /^Bandeja/ })
    .click()
  return win
}

test('una prueba: cómo se hace a la vista y cada cosa debajo de su casilla', async () => {
  const win = await abrir()
  const q1 = win.locator('[data-q="Q-1"]').first()
  // Las instrucciones y su script, arriba y sin abrir nada.
  await expect(q1.locator('.contexto li')).toHaveText([
    'Escribe «lám».',
    'Borra letra por letra con Retroceso.',
  ])
  await expect(q1.getByRole('button', { name: /detalles|Mostrar todo/ })).toHaveCount(0)
  const casillas = q1.locator('.con-suyo')
  await expect(casillas).toHaveCount(4)
  await expect(casillas.nth(0).locator('.texto-punto')).toHaveText('Con tres letras queda solo lo que buscas')
  await expect(casillas.nth(0).locator('.nombre-pz')).toHaveText(['Así tiene que quedar la lista', 'Antes'])
  await expect(casillas.nth(1).locator('.nombre-pz')).toHaveText(['buscar'])
  await expect(casillas.nth(1).frameLocator('iframe').getByRole('heading', { name: 'Buscar' })).toBeVisible()
  // La que no está y la dañada lo dicen, con su nombre y su ruta; ninguna imagen rota.
  await casillas.nth(2).scrollIntoViewIfNeeded()
  await expect(casillas.nth(2).locator('.mini-pz.falta')).toHaveText([
    'No está en esta PC.',
    'El archivo está dañado: no se pudo abrir.',
  ])
  await expect(casillas.nth(2).locator('.nombre-pz').first()).toHaveText(
    'Lámpara de pie · evidencia/no-esta.png',
  )
  // Nada se repite arriba, y la imagen que solo nombra el contexto queda como enlace.
  await expect(q1.locator('.citado-q')).toHaveCount(0)
  await expect(q1.locator('.contexto').getByRole('link', { name: 'evidencia/conica.svg' })).toBeVisible()
  await expect(q1.locator('.scripts-q')).toHaveCount(2)
  await expect(casillas.nth(3).getByRole('button', { name: 'Cerrar todo' })).toBeVisible()
  await q1.screenshot({ path: 'test-results/pri10-prueba.png' })

  // Con el teclado: se abre en grande, se pasa a la otra de su casilla y el foco vuelve; la casilla no se marca.
  await casillas.nth(0).getByRole('button', { name: 'Así tiene que quedar la lista' }).focus()
  await win.keyboard.press('Enter')
  await expect(win.getByRole('dialog', { name: 'Así tiene que quedar la lista' })).toBeVisible()
  await win.keyboard.press('ArrowRight')
  await expect(win.getByRole('dialog', { name: 'Antes' })).toBeVisible()
  await win.screenshot({ path: 'test-results/pri10-visor.png' })
  await win.keyboard.press('Escape')
  await expect(win.getByRole('dialog')).toHaveCount(0)
  await expect(casillas.nth(0).getByRole('button', { name: 'Antes' })).toBeFocused()
  await expect(casillas.nth(0).getByRole('checkbox')).not.toBeChecked()
  await casillas.nth(1).getByRole('button', { name: 'Agrandar la maqueta buscar' }).click()
  await expect(win.getByRole('dialog', { name: 'buscar' })).toBeVisible()
  await win.keyboard.press('Escape')

  await casillas.nth(3).getByRole('button', { name: 'Cerrar todo' }).click()
  await expect(win.getByRole('region', { name: 'Consolas' }).locator('.pantalla-consola')).toContainText(
    'todo-cerrado',
  )

  // La larga se corta a ocho renglones, con «Mostrar todo».
  const q4 = win.locator('[data-q="Q-4"]').first()
  const texto = q4.locator('.contexto')
  // La frase y siete pasos enteros; el octavo, nada.
  const pasosALaVista = () =>
    texto.evaluate((e) => {
      const fin = e.getBoundingClientRect().bottom
      const pasos = [...e.querySelectorAll('li')].map((li) => li.getBoundingClientRect())
      return {
        enteros: pasos.filter((p) => p.bottom <= fin + 1).length,
        cortados: pasos.filter((p) => p.top < fin - 4 && p.bottom > fin + 4).length,
      }
    })
  expect(await pasosALaVista()).toEqual({ enteros: 7, cortados: 0 })
  await q4.screenshot({ path: 'test-results/pri10-larga.png' })
  await q4.getByRole('button', { name: 'Mostrar todo' }).click()
  expect(await pasosALaVista()).toEqual({ enteros: 12, cortados: 0 })
  await q4.getByRole('button', { name: 'Mostrar menos' }).click()
  expect(await pasosALaVista()).toEqual({ enteros: 7, cortados: 0 })

  // Con ocho justos, todo a la vista: el aire entre la frase y los pasos no cuenta como un renglón.
  const q6 = win.locator('[data-q="Q-6"]').first()
  await expect(q6.locator('.contexto li')).toHaveCount(7)
  await expect(q6.getByRole('button', { name: 'Mostrar todo' })).toHaveCount(0)
  await q6.screenshot({ path: 'test-results/pri10-ocho.png' })

  // El enlace de la imagen que solo nombra el texto la abre en Archivos.
  await q1.locator('.contexto').getByRole('link', { name: 'evidencia/conica.svg' }).click()
  await expect(win.getByRole('heading', { name: /^Archivos/ }).first()).toBeVisible()
  await expect(win.getByText('docs/evidencia/conica.svg', { exact: true })).toBeVisible()
  await expect(win.locator('.archivos-visor .imagen img')).toBeVisible()
})

test('una decisión: lo de cada opción debajo de ella, y mirar no la elige', async () => {
  const win = await abrir()
  const q2 = win.locator('[data-q="Q-2"]').first()
  const opciones = q2.locator('.con-suyo')
  await expect(q2.getByText('Dos lámparas, sin regulador.')).toBeVisible()
  await expect(opciones.nth(0).locator('.texto-opcion')).toHaveText(
    'Cónica (gasta menos)alumbra solo la mesa',
  )
  // Sola y sin nombre: sin pie, y en grande lleva el de su opción.
  await expect(q2.locator('.nombre-pz')).toHaveCount(0)
  // Lo que nombra una opción es un enlace: sin comillas invertidas, y no se muestra.
  await expect(opciones.nth(1).locator('.cambia')).toHaveText(
    'alumbra parejo todo el cuarto, no como evidencia/antes.svg',
  )
  await expect(
    opciones.nth(1).locator('.cambia').getByRole('link', { name: 'evidencia/antes.svg' }),
  ).toBeVisible()
  await expect(opciones.nth(1).locator('img.mini-pz')).toHaveCount(1)
  const redonda = opciones.nth(1).locator('img.mini-pz')
  await redonda.scrollIntoViewIfNeeded()
  await expect.poll(() => redonda.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBe(1280)
  await q2.screenshot({ path: 'test-results/pri10-decision.png' })
  await redonda.click()
  await expect(win.getByRole('dialog', { name: 'Redonda' })).toBeVisible()
  await win.keyboard.press('Escape')
  await expect(opciones.nth(1).getByRole('radio')).not.toBeChecked()
  // El contexto corto, a la vista debajo de las opciones; el largo, plegado.
  await expect(q2.locator('.contexto')).toBeVisible()
  const debajo = await q2.locator('.contexto').evaluate((e) => e.getBoundingClientRect().top)
  expect(debajo).toBeGreaterThan(
    await q2.locator('.opcion-q.otro').evaluate((e) => e.getBoundingClientRect().bottom - 1),
  )
  await expect(q2.getByRole('button', { name: /detalles/ })).toHaveCount(0)
  const q3 = win.locator('[data-q="Q-3"]').first()
  await expect(q3.locator('.contexto')).toBeHidden()
  await q3.getByRole('button', { name: 'Mostrar detalles · contexto' }).click()
  await expect(q3.locator('.contexto')).toBeVisible()
  await q3.screenshot({ path: 'test-results/pri10-decision-larga.png' })

  // Marcar llena la respuesta; enviar la escribe como siempre, con la ruta.
  await opciones.nth(1).getByRole('radio').check()
  await q2.getByRole('button', { name: 'Enviar' }).click()
  await expect(q2.locator('.resumen-q')).toContainText('Redonda')
  await expect(q2.locator('.resumen-q img.mini-pz')).toHaveCount(1)
  await q2.screenshot({ path: 'test-results/pri10-respondida.png' })
  expect(await readFile(join(raiz, 'Alfa/docs/respuestas/Q-2.md'), 'utf8')).toContain(
    '**Opción:** B) Redonda\n',
  )
})

test('una de antes, sin la línea: lo que cita, todo arriba, como siempre', async () => {
  const win = await abrir()
  const q5 = win.locator('[data-q="Q-5"]').first()
  await expect(q5.locator('.con-suyo .suyo')).toHaveCount(0)
  await expect(q5.locator('.citado-q img')).toHaveCount(2)
  await expect(q5.locator('.scripts-q').getByRole('button', { name: 'Cerrar todo' })).toBeVisible()
  // Su contexto sigue plegado.
  await expect(q5.locator('.contexto')).toHaveCount(0)
  await expect(q5.locator('.detalles')).toHaveCount(0)
  await expect(q5.getByRole('button', { name: /^Mostrar detalles/ })).toBeVisible()
  await q5.screenshot({ path: 'test-results/pri10-de-antes.png' })
  await q5.getByRole('button', { name: /^Mostrar detalles/ }).click()
  await expect(q5.locator('.detalles .contexto')).toBeVisible()
})

test('en el chat, un script nombrado lleva su botón y lo corre', async () => {
  const win = await abrir()
  const campo = win.getByRole('textbox', { name: 'Mensaje para la IA' })
  await campo.fill(
    '/mi-skill Con Scripts › «Abrir el catálogo». Y `scripts.md` › Perdido, otra vez `scripts.md` › Perdido.',
  )
  await campo.press('Enter')
  const boton = win.locator('.hilo').getByRole('button', { name: 'Abrir el catálogo' })
  await expect(boton).toBeVisible({ timeout: 20_000 })
  await expect(win.locator('.hilo .corre-chat')).toHaveCount(2)
  await expect(win.locator('.hilo').getByRole('button', { name: 'Perdido' })).toBeDisabled()
  await win.locator('.hilo').screenshot({ path: 'test-results/pri10-chat.png' })
  await boton.click()
  await expect(win.getByRole('region', { name: 'Consolas' }).locator('.pantalla-consola')).toContainText(
    'catalogo-abierto',
  )
  // Uno que ya no está: lo dice un aviso.
  await writeFile(join(raiz, 'Alfa/docs/scripts.md'), '# Scripts\n')
  await boton.click()
  await expect(win.getByRole('alert')).toContainText('No se pudo correr «Abrir el catálogo»')
  await win.screenshot({ path: 'test-results/pri10-chat-aviso.png' })
})
