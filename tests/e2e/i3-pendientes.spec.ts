// I-3: la Bandeja de entrada de cada proyecto con el motor falso (sin la Bandeja de todos, D-111): responder una
// decisión y una prueba (también a medias), «Ver entero» en Docs, cambiar algo afuera mientras se responde y Responder
// desde la conversación (H-9, H-10, H-11, F-3).
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'
import { abrirPregunta } from './pregunta'

let raiz: string
let datos: string

async function proyecto(nombre: string, archivos: Record<string, string>) {
  for (const [ruta, texto] of Object.entries(archivos)) {
    await mkdir(join(raiz, nombre, ruta, '..'), { recursive: true })
    await writeFile(join(raiz, nombre, ruta), texto)
  }
}
const ficha = JSON.stringify({
  version: 1,
  descripcion: 'Un proyecto',
  estado: 'en-desarrollo',
  etiquetas: [],
  icono: null,
  archivado: false,
  reemplazadoPor: null,
})
const estado = (preguntas: string) =>
  `# Estado\n\n## Hito actual\n7 — Construcción\n\n## Preguntas abiertas\n${preguntas}\n\n## Próximo paso\nSeguir.\n`

const ALFA = `- **Q-7 — ¿La miniatura muestra el modelo 3D o la textura plana?**
  Tipo: decisión · frena
  Decide: cómo se ve cada modelo en la galería. Frena la galería.
  Contexto: D-032 (miniaturas), \`04-ux.md\` › W-14. ${'Cómo se llegó a las dos formas, contado entero. '.repeat(12)}Opciones: A) 3D (recomendada) — tarda un poco más en cargar · B) plana.
- **Q-8 — ¿I-4 (clasificar) funciona como esperabas?**
  Tipo: prueba
  Contexto: instalá la última versión (\`scripts.md\` › Abrir Iridium).
  - [ ] Abre la app sin errores
  - [ ] Clasifica en Pendientes
  - [ ] El número baja al responder`

async function abrir(extra: Record<string, string> = {}): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_FALSO_PASO_MS: '150',
    ...extra,
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return { app, win }
}

/** La Bandeja de entrada de un proyecto, desde la grilla. */
async function bandeja(win: Page, nombre: string) {
  await win.keyboard.press('Control+1')
  await win.locator('.tarjeta', { hasText: nombre }).click()
  await win
    .getByRole('navigation', { name: 'Secciones del proyecto' })
    .getByRole('button', { name: /^Bandeja de entrada/ })
    .click()
  await expect(win.locator('.zona-principal')).toHaveAttribute('aria-label', nombre)
}

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  await proyecto('Alfa', {
    '.proyecto.json': ficha,
    'docs/estado.md': estado(ALFA),
    'docs/decisiones.md':
      '# Decisiones\n\n## D-032 — Miniaturas en la galería\nLas miniaturas se generan al importar, en segundo plano.\n',
    'docs/04-ux.md':
      '# UX\n\n## Pantallas\n\n### W-13 — Inicio\nLa portada.\n\n### W-14 — Galería\nGrilla de cuatro columnas con la miniatura de cada modelo.\n',
    'docs/scripts.md': '# Scripts\n\n## Abrir Iridium\nPara usarlo.\n\n**Ejecutar:** `x.exe`\n',
  })
  await proyecto('Beta', {
    '.proyecto.json': ficha,
    'docs/estado.md': estado('- **Q-2 — ¿Por qué área empezamos?**\n  Opciones: A) Archivos · B) Notas.'),
  })
  await proyecto('Gestor', {
    '.proyecto.json': ficha,
    'docs/estado.md': estado('- **Q-3 — ¿La 1.2.0 anda?**'),
    'docs/respuestas/Q-3.md': '# Q-3 — ¿La 1.2.0 anda?\n\nSí.\n',
  })
})

test.afterEach(async () => {
  await cerrarAbiertas()
  await rm(raiz, { recursive: true, force: true, maxRetries: 5 })
  await rm(datos, { recursive: true, force: true, maxRetries: 5 })
})

test('los pendientes del proyecto con lo que citan y «Ver entero» en Docs (H-9)', async () => {
  const { app, win } = await abrir()
  // Alfa tiene preguntas: se entra por su Bandeja.
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await expect(win.locator('.act.elegida')).toHaveAttribute('aria-label', /^Bandeja de entrada/)

  const q7 = win.locator('.pregunta[data-q="Q-7"]')
  await expect(q7.locator('.cab-q')).toContainText('decisión')
  await expect(q7.locator('.cab-q')).toContainText('Frena')
  // Qué se decide, arriba y a la vista (D-325); cada opción con lo que cambia, debajo.
  await expect(q7.locator('.decide')).toContainText('Qué se decide')
  await expect(q7.locator('.decide p')).toHaveText('cómo se ve cada modelo en la galería. Frena la galería.')
  await expect(q7.locator('.opcion-q').first().locator('.cambia')).toHaveText('tarda un poco más en cargar')
  await expect(q7.locator('.opcion-q').nth(1).locator('.cambia')).toHaveCount(0)
  // El contexto largo y las citas, plegados en «Mostrar detalles» (Q-62); lo citado, una línea por cita, sin su texto.
  await expect(q7.locator('.cab-cita')).toHaveCount(0)
  await q7.getByRole('button', { name: 'Mostrar detalles · contexto y 2 citas' }).click()
  await expect(q7.locator('.cab-cita .ref')).toHaveText(['D-032', '04-ux.md › W-14'])
  await expect(q7.locator('.cab-cita .nombre')).toHaveText(['Miniaturas en la galería', 'Galería'])
  await expect(q7.locator('.citas-linea')).not.toContainText('Las miniaturas se generan al importar')
  await expect(q7.locator('.opcion-q').first()).toContainText('recomendada')
  // La estrella de la recomendada va en amarillo (R-85).
  await expect(q7.locator('.recomendada .ic')).toHaveCSS('color', 'rgb(242, 201, 76)')
  // «Otro» entra entero antes de su campo, sin pisarlo (R-86).
  const otro = q7.locator('.opcion-q.otro')
  const rotulo = await otro.locator('.letra-q').evaluate((e) => {
    const r = e.getBoundingClientRect()
    return { derecha: r.right, entra: e.scrollWidth <= e.clientWidth }
  })
  const campo = await otro.locator('textarea').evaluate((e) => e.getBoundingClientRect().left)
  expect(rotulo.entra).toBe(true)
  expect(rotulo.derecha).toBeLessThanOrEqual(campo)
  await expect(win.locator('.grupo-q .bloque-titulo')).toHaveText([/^Frenan el proyecto/, /^Sin responder/])
  await win.screenshot({ path: 'test-results/i3-pendientes.png' })

  // «Ver» abre el documento en Docs, en su sección; Atrás vuelve a la Bandeja.
  await q7.locator('.cab-cita').nth(1).getByRole('button', { name: 'Ver' }).click()
  const docs = win.locator('[data-seccion="docs"]')
  await expect(docs.locator('.docs-ruta')).toHaveText('04-ux.md')
  await expect(docs.locator('[id="w-14"]')).toBeInViewport()
  await win.screenshot({ path: 'test-results/i3-ver-entero.png' })
  await win.keyboard.press('Alt+ArrowLeft')
  await expect(q7).toBeVisible()

  // Los códigos del contexto también llevan a su documento.
  await q7.locator('.contexto a', { hasText: 'D-032' }).click()
  await expect(docs.locator('.docs-ruta')).toHaveText('decisiones.md')
  await app.close()
})

test('responder una decisión y una prueba, también a medias (H-10, H-11, F-3)', async () => {
  const { app, win } = await abrir()
  await bandeja(win, 'Alfa')
  const q7 = win.locator('.pregunta[data-q="Q-7"]')
  const enviar7 = q7.getByRole('button', { name: 'Enviar' })
  await expect(enviar7).toBeDisabled()
  await q7.getByText('plana', { exact: true }).click()
  await q7.getByRole('textbox', { name: 'Nota' }).fill('Más liviana.')
  await enviar7.click()
  await expect(q7.locator('.cab-q')).toContainText('Respondida, sin procesar')
  expect(await readFile(join(raiz, 'Alfa', 'docs', 'respuestas', 'Q-7.md'), 'utf8')).toBe(
    '# Q-7 — ¿La miniatura muestra el modelo 3D o la textura plana?\n\n**Opción:** B) plana\n\nMás liviana.\n',
  )
  // Baja el total del inicio y la cuenta de la pestaña.
  await expect(win.getByRole('button', { name: /^Inicio/ })).toHaveAttribute(
    'aria-label',
    /^Inicio, 2 en la bandeja/,
  )
  await expect(win.locator('.barra-proyectos .proy', { hasText: 'Alfa' }).locator('.cuenta')).toHaveText('1')

  // La prueba: lo escrito sigue al ir a otro proyecto y volver.
  const q8 = win.locator('.pregunta[data-q="Q-8"]')
  await abrirPregunta(q8)
  // Tocar el texto del punto no lo marca: solo la casilla.
  await q8.getByText('Abre la app sin errores', { exact: true }).click()
  await expect(q8.getByRole('checkbox', { name: 'Abre la app sin errores' })).not.toBeChecked()
  await q8.getByRole('checkbox', { name: 'Abre la app sin errores' }).check()
  // Una nota larga crece hacia abajo en vez de correrse a un costado.
  const nota = q8.getByRole('textbox', { name: 'Nota general' })
  const alto = (await nota.boundingBox())?.height ?? 0
  await nota.fill('Una nota larga '.repeat(30))
  expect((await nota.boundingBox())?.height ?? 0).toBeGreaterThan(alto * 2)
  await nota.fill('')
  await q8.getByRole('textbox', { name: 'Nota de: Clasifica en Pendientes' }).fill('no aparece la tarjeta')
  await bandeja(win, 'Beta')
  await bandeja(win, 'Alfa')
  await expect(q8.getByRole('checkbox', { name: 'Abre la app sin errores' })).toBeChecked()

  // A medias: se guarda solo (sin «Guardar a medias», T-58) y queda en Iridium, no en el proyecto.
  await expect(q8.getByRole('button', { name: 'Guardar a medias' })).toHaveCount(0)
  await expect(q8).not.toContainText('Se guarda en respuestas/')
  expect(await readdir(join(raiz, 'Alfa', 'docs', 'respuestas'))).toEqual(['Q-7.md'])
  await win.screenshot({ path: 'test-results/i3-a-medias.png' })

  await q8.getByRole('checkbox', { name: 'El número baja al responder' }).check()
  await q8.getByRole('button', { name: 'Enviar' }).click()
  await expect(q8.locator('.cab-q')).toContainText('Respondida, sin procesar')
  expect(await readFile(join(raiz, 'Alfa', 'docs', 'respuestas', 'Q-8.md'), 'utf8')).toBe(
    [
      '# Q-8 — ¿I-4 (clasificar) funciona como esperabas?',
      '',
      '- [x] Abre la app sin errores',
      '- [ ] Clasifica en Pendientes — no aparece la tarjeta',
      '- [x] El número baja al responder',
      '',
    ].join('\n'),
  )

  // Corregir una respondida (plegada al pasar a Respondidas).
  await abrirPregunta(q7)
  await q7.getByRole('button', { name: 'Corregir' }).click()
  // R-109: mientras se corrige ya no dice «Respondida, sin procesar».
  await expect(q7.locator('.cab-q')).toContainText('Corrigiendo, sin enviar')
  await expect(q7.locator('.cab-q')).not.toContainText('Respondida, sin procesar')
  await q7.getByText('3D', { exact: true }).click()
  await q7.getByRole('button', { name: 'Enviar' }).click()
  await expect(q7.locator('.resumen-q')).toContainText('3D')
  await expect(q7.locator('.cab-q')).toContainText('Respondida, sin procesar')
  expect(await readFile(join(raiz, 'Alfa', 'docs', 'respuestas', 'Q-7.md'), 'utf8')).toContain('A) 3D')
  await app.close()
})

test('pegar una imagen en la respuesta: se ve, se quita con la ✕ y la respuesta la cita (R-158)', async () => {
  const { app, win } = await abrir()
  await bandeja(win, 'Alfa')
  const q7 = win.locator('.pregunta[data-q="Q-7"]')
  await q7.getByText('plana', { exact: true }).click()
  const nota = q7.getByRole('textbox', { name: 'Nota' })
  await nota.fill('Así se ve.')
  // Pegar dos imágenes, como Ctrl+V con una captura en el portapapeles.
  const pegar = () =>
    nota.evaluate((el) => {
      const b64 =
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
      const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))
      const dt = new DataTransfer()
      dt.items.add(new File([bytes], 'captura.png', { type: 'image/png' }))
      el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }))
    })
  await pegar()
  await expect(q7.locator('.imagen-q img')).toHaveCount(1)
  await pegar()
  await expect(q7.locator('.imagen-q img')).toHaveCount(2)
  // El texto de la nota no cambió: la imagen no se pega como texto.
  await expect(nota).toHaveValue('Así se ve.')
  await q7.getByRole('button', { name: 'Quitar la imagen 1' }).click()
  await expect(q7.locator('.imagen-q img')).toHaveCount(1)
  await win.screenshot({ path: 'test-results/r158-imagen-pegada.png' })
  // Un clic o Enter la abre en grande y Esc la cierra, sin perder la respuesta (R-231).
  const visor = win.locator('.visor')
  await q7.locator('.imagen-q img').click()
  await expect(visor.locator('img')).toBeVisible()
  await win.screenshot({ path: 'test-results/r231-en-grande.png' })
  await win.keyboard.press('Escape')
  await expect(visor).toHaveCount(0)
  await expect(q7.locator('.imagen-q img')).toBeFocused()
  await win.keyboard.press('Enter')
  await expect(visor).toHaveCount(1)
  await win.keyboard.press('Escape')
  await expect(nota).toHaveValue('Así se ve.')
  await q7.getByRole('button', { name: 'Enviar' }).click()
  await expect(q7.locator('.cab-q')).toContainText('Respondida, sin procesar')
  const carpeta = join(raiz, 'Alfa', 'docs', 'respuestas')
  const imagenes = (await readdir(join(carpeta, 'Q-7'))).sort()
  expect(imagenes).toHaveLength(2)
  expect(await readFile(join(carpeta, 'Q-7.md'), 'utf8')).toBe(
    `# Q-7 — ¿La miniatura muestra el modelo 3D o la textura plana?\n\n**Opción:** B) plana\n\nAsí se ve.\n\n![imagen 1](Q-7/${imagenes[1]})\n`,
  )
  // Respondida, el resumen la muestra.
  await abrirPregunta(q7)
  await expect(q7.locator('.resumen-q .imagen-q img')).toHaveCount(1)
  await q7.locator('.resumen-q .imagen-q img').click()
  await expect(visor).toHaveCount(1)
  await app.close()
})

/** Alguien responde la Q-2 de Beta desde afuera, y enseguida el usuario envía la suya. */
async function responderAlaVez(win: Page, q2 = win.locator('.pregunta[data-q="Q-2"]')) {
  await q2.getByText('Notas', { exact: true }).click()
  await q2.getByRole('textbox', { name: 'Nota', exact: true }).fill('Es lo que más uso.')
  await mkdir(join(raiz, 'Beta', 'docs', 'respuestas'), { recursive: true })
  await writeFile(
    join(raiz, 'Beta', 'docs', 'respuestas', 'Q-2.md'),
    '# Q-2 — ¿Por qué área empezamos?\n\n**Opción:** A) Archivos\n',
  )
  await q2.getByRole('button', { name: 'Enviar' }).click()
  await expect(q2.locator('.recuadro.aviso')).toContainText('La respuesta cambió fuera de Iridium')
  return q2
}
const respuestaQ2 = () => readFile(join(raiz, 'Beta', 'docs', 'respuestas', 'Q-2.md'), 'utf8')
/** El aviso, lo de afuera y lo escrito siguen ahí, y la pregunta no se movió de grupo (T-332). */
async function sigueElAviso(q2: ReturnType<Page['locator']>) {
  await expect(q2.locator('.recuadro.aviso')).toContainText('Archivos')
  await expect(q2.getByRole('radio', { name: 'Notas' })).toBeChecked()
  await expect(q2.getByRole('textbox', { name: 'Nota', exact: true })).toHaveValue('Es lo que más uso.')
  await expect(q2.locator('.cab-q')).not.toContainText('Respondida')
}

test('si la respuesta cambió afuera, pregunta antes de reemplazarla y espera a que elijas (T-332)', async () => {
  const { app, win } = await abrir()
  await bandeja(win, 'Beta')
  const q2 = await responderAlaVez(win)
  // Iridium se entera del archivo a los pocos segundos: el aviso no se va.
  await win.waitForTimeout(5000)
  await sigueElAviso(q2)
  await expect(win.locator('.grupo-q .bloque-titulo')).toHaveText([/^Sin responder/])
  await win.screenshot({ path: 'test-results/i3-cambio-afuera.png' })
  // Enviar de nuevo tampoco pisa la de afuera sin elegir.
  await q2.getByRole('button', { name: 'Enviar' }).click()
  await win.waitForTimeout(500)
  await sigueElAviso(q2)
  expect(await respuestaQ2()).toContain('A) Archivos')
  // Ni al ir a otro proyecto y volver.
  await bandeja(win, 'Alfa')
  await bandeja(win, 'Beta')
  await sigueElAviso(q2)
  await q2.getByRole('button', { name: 'Reemplazar con la mía' }).click()
  await expect(q2.locator('.cab-q')).toContainText('Respondida, sin procesar')
  await expect(q2.locator('.recuadro.aviso')).toHaveCount(0)
  expect(await respuestaQ2()).toContain('B) Notas')
  expect(await respuestaQ2()).toContain('Es lo que más uso.')
  await app.close()
})

/** Beta con un frente, Compartir, que tiene la Q-2. */
async function betaConFrente() {
  await proyecto('Beta', {
    'docs/estado.md': `${estado('- **Q-2 — ¿Por qué área empezamos?**\n  Tipo: decisión · Frente: Compartir\n  Opciones: A) Archivos · B) Notas.')}\n## Módulos\n| Frente | Tipo | Paso | Estado |\n|---|---|---|---|\n| Compartir (\`modulos/compartir/estado.md\`) | sección | 7. Construcción | en curso |\n`,
    'docs/modulos/compartir/estado.md':
      '# Compartir — estado\n\n## Ruta\n- [ ] Elegir el área (Q-2)\n\n## Próximo paso\nSeguir.\n',
  })
  await mkdir(join(raiz, 'Beta', 'docs', 'respuestas'), { recursive: true })
}

test('«Dejar la de afuera» se queda con la de afuera, también desde Frentes (T-332)', async () => {
  await betaConFrente()
  const { app, win } = await abrir()
  await win.locator('.tarjeta', { hasText: 'Beta' }).click()
  await win
    .getByRole('navigation', { name: 'Secciones del proyecto' })
    .getByRole('button', { name: 'Frentes' })
    .click()
  await win.getByRole('tab', { name: 'Compartir' }).click()
  // La Bandeja sigue armada detrás, con la misma pregunta: acá, la del frente.
  const q2 = await responderAlaVez(win, win.locator('.preguntas-frente .pregunta[data-q="Q-2"]'))
  await win.waitForTimeout(5000)
  await sigueElAviso(q2)
  await win.screenshot({ path: 'test-results/t332-frentes.png' })
  await q2.getByRole('button', { name: 'Dejar la de afuera' }).click()
  // Respondida, ya no espera en Frentes; en la Bandeja está con la de afuera.
  await expect(q2).toHaveCount(0)
  await bandeja(win, 'Beta')
  const enLaBandeja = win.locator('.resumen .pregunta[data-q="Q-2"]')
  await expect(enLaBandeja.locator('.cab-q')).toContainText('Respondida, sin procesar')
  await expect(enLaBandeja.locator('.resumen-q')).toContainText('Archivos')
  expect(await respuestaQ2()).toContain('A) Archivos')
  await app.close()
})

test('si la de afuera llega antes de Enviar, avisa sola, en la Bandeja y en Frentes (T-333)', async () => {
  await betaConFrente()
  const { app, win } = await abrir()
  await bandeja(win, 'Beta')
  const enFrentes = win.locator('.preguntas-frente .pregunta[data-q="Q-2"]')
  await win
    .getByRole('navigation', { name: 'Secciones del proyecto' })
    .getByRole('button', { name: 'Frentes' })
    .click()
  await win.getByRole('tab', { name: 'Compartir' }).click()
  await enFrentes.getByText('Notas', { exact: true }).click()
  await enFrentes.getByRole('textbox', { name: 'Nota', exact: true }).fill('Es lo que más uso.')
  await writeFile(
    join(raiz, 'Beta', 'docs', 'respuestas', 'Q-2.md'),
    '# Q-2 — ¿Por qué área empezamos?\n\n**Opción:** A) Archivos\n',
  )
  await expect(enFrentes.locator('.recuadro.aviso')).toBeVisible({ timeout: 15_000 })
  await win.waitForTimeout(2000)
  await sigueElAviso(enFrentes)
  await bandeja(win, 'Beta')
  const q2 = win.locator('.resumen .pregunta[data-q="Q-2"]')
  await sigueElAviso(q2)
  await q2.getByRole('button', { name: 'Enviar' }).click()
  await win.waitForTimeout(500)
  expect(await respuestaQ2()).toContain('A) Archivos')
  await q2.getByRole('button', { name: 'Reemplazar con la mía' }).click()
  await expect(q2.locator('.cab-q')).toContainText('Respondida, sin procesar')
  // La propia, al releerse, no avisa.
  await win.waitForTimeout(3000)
  await expect(q2.locator('.recuadro.aviso')).toHaveCount(0)
  expect(await respuestaQ2()).toContain('B) Notas')
  await app.close()
})

test('la de afuera con otro título se muestra tal cual, y dejarla no suelta lo escrito (T-334)', async () => {
  const { app, win } = await abrir()
  await bandeja(win, 'Beta')
  const q2 = win.locator('.resumen .pregunta[data-q="Q-2"]')
  await q2.getByText('Notas', { exact: true }).click()
  await q2.getByRole('textbox', { name: 'Nota', exact: true }).fill('Es lo que más uso.')
  const otra = '# Q-2 — ¿Con qué seguimos?\n\n**Opción:** A) Archivos\n\nPorque sí.\n'
  await mkdir(join(raiz, 'Beta', 'docs', 'respuestas'), { recursive: true })
  await writeFile(join(raiz, 'Beta', 'docs', 'respuestas', 'Q-2.md'), otra)
  // Sale sola, sin tocar Enviar.
  const aviso = q2.locator('.recuadro.aviso')
  await expect(aviso).toContainText('el título del archivo no coincide', { timeout: 15_000 })
  await expect(aviso.locator('.archivo-q')).toHaveText(otra.trim())
  await win.screenshot({ path: 'test-results/t334-otro-titulo.png' })
  await aviso.getByRole('button', { name: 'Dejar el archivo y seguir con lo mío' }).click()
  await expect(aviso).toHaveCount(0)
  await win.waitForTimeout(4000)
  await expect(aviso).toHaveCount(0)
  await expect(q2.getByRole('radio', { name: 'Notas' })).toBeChecked()
  await expect(q2.getByRole('textbox', { name: 'Nota', exact: true })).toHaveValue('Es lo que más uso.')
  expect(await respuestaQ2()).toBe(otra)
  // Ya la vio y eligió seguir: Enviar guarda la suya.
  await q2.getByRole('button', { name: 'Enviar' }).click()
  await expect(q2.locator('.cab-q')).toContainText('Respondida, sin procesar')
  expect(await respuestaQ2()).toContain('B) Notas')
  await app.close()
})

test('lo que quedó a medias al cerrar Iridium también avisa, y Enviar no pisa el archivo (T-334)', async () => {
  let { app, win } = await abrir()
  await bandeja(win, 'Beta')
  let q2 = win.locator('.resumen .pregunta[data-q="Q-2"]')
  await q2.getByText('Notas', { exact: true }).click()
  await q2.getByRole('textbox', { name: 'Nota', exact: true }).fill('Es lo que más uso.')
  // Lo escrito se guarda a medias solo, un momento después.
  await win.waitForTimeout(1500)
  await app.close()
  ;({ app, win } = await abrir())
  // Abre de vuelta en Beta (D-060), en su Bandeja.
  q2 = win.locator('.resumen .pregunta[data-q="Q-2"]')
  await expect(q2.locator('.cab-q')).toContainText('A medias')
  const otra = '# Q-2 — ¿Con qué seguimos?\n\n**Opción:** A) Archivos\n'
  await mkdir(join(raiz, 'Beta', 'docs', 'respuestas'), { recursive: true })
  await writeFile(join(raiz, 'Beta', 'docs', 'respuestas', 'Q-2.md'), otra)
  await expect(q2.locator('.archivo-q')).toHaveText(otra.trim(), { timeout: 15_000 })
  await q2.getByRole('button', { name: 'Enviar' }).click()
  await win.waitForTimeout(500)
  await expect(q2.locator('.archivo-q')).toBeVisible()
  await expect(q2.getByRole('radio', { name: 'Notas' })).toBeChecked()
  expect(await respuestaQ2()).toBe(otra)
  await app.close()
})

/** Beta reabierta, con la Q-2 a medias de antes: abre de vuelta en su Bandeja (D-060). */
async function reabrirBeta() {
  const { app, win } = await abrir()
  const q2 = win.locator('.resumen .pregunta[data-q="Q-2"]')
  await expect(q2).toBeVisible()
  return { app, win, q2, aviso: q2.locator('.recuadro.aviso') }
}
async function q2AMedias() {
  const { app, win } = await abrir()
  await bandeja(win, 'Beta')
  const q2 = win.locator('.resumen .pregunta[data-q="Q-2"]')
  await q2.getByText('Notas', { exact: true }).click()
  await q2.getByRole('textbox', { name: 'Nota', exact: true }).fill('Es lo que más uso.')
  await win.waitForTimeout(1500)
  await mkdir(join(raiz, 'Beta', 'docs', 'respuestas'), { recursive: true })
  return { app, win, q2, archivo: join(raiz, 'Beta', 'docs', 'respuestas', 'Q-2.md') }
}

test('al abrir Iridium avisa del archivo que se escribió con ella cerrada, hasta que elijas (T-335)', async () => {
  const antes = await q2AMedias()
  await antes.app.close()
  const otra = '# Q-2 — ¿Con qué seguimos?\n\n**Opción:** A) Archivos\n'
  await writeFile(antes.archivo, otra)
  let r = await reabrirBeta()
  await expect(r.aviso.locator('.archivo-q')).toHaveText(otra.trim())
  await r.win.screenshot({ path: 'test-results/t335-al-abrir.png' })
  await r.q2.getByRole('button', { name: 'Enviar' }).click()
  await r.win.waitForTimeout(500)
  expect(await respuestaQ2()).toBe(otra)
  // Cerrar sin elegir no es elegir.
  await r.app.close()
  r = await reabrirBeta()
  await expect(r.aviso.locator('.archivo-q')).toHaveText(otra.trim())
  await expect(r.q2.getByRole('textbox', { name: 'Nota', exact: true })).toHaveValue('Es lo que más uso.')
  await r.aviso.getByRole('button', { name: 'Dejar el archivo y seguir con lo mío' }).click()
  await expect(r.aviso).toHaveCount(0)
  await r.win.waitForTimeout(1000)
  await r.app.close()
  // Ya eligió: no vuelve a preguntar, y Enviar guarda la suya.
  r = await reabrirBeta()
  await expect(r.q2.locator('.cab-q')).toContainText('A medias')
  await r.win.waitForTimeout(3000)
  await expect(r.aviso).toHaveCount(0)
  await r.q2.getByRole('button', { name: 'Enviar' }).click()
  await expect(r.q2.locator('.cab-q')).toContainText('Respondida, sin procesar')
  expect(await respuestaQ2()).toContain('B) Notas')
  await r.app.close()
})

test('al abrir avisa también si la otra responde la pregunta, y dejarla no vuelve a preguntar (T-335)', async () => {
  const antes = await q2AMedias()
  await antes.app.close()
  await writeFile(antes.archivo, '# Q-2 — ¿Por qué área empezamos?\n\n**Opción:** A) Archivos\n')
  let r = await reabrirBeta()
  await expect(r.aviso).toBeVisible()
  await sigueElAviso(r.q2)
  await r.aviso.getByRole('button', { name: 'Dejar la de afuera' }).click()
  await expect(r.q2.locator('.cab-q')).toContainText('Respondida, sin procesar')
  await r.win.waitForTimeout(1000)
  await r.app.close()
  r = await reabrirBeta()
  await r.win.waitForTimeout(2000)
  await expect(r.aviso).toHaveCount(0)
  await expect(r.q2.locator('.resumen-q')).toContainText('Archivos')
  await r.app.close()
})

test('la corrección sin enviar sigue al reabrir, con su aviso si cambió afuera, y Cancelar la borra (T-336)', async () => {
  const enviada = '# Q-2 — ¿Por qué área empezamos?\n\n**Opción:** A) Archivos\n'
  await mkdir(join(raiz, 'Beta', 'docs', 'respuestas'), { recursive: true })
  await writeFile(join(raiz, 'Beta', 'docs', 'respuestas', 'Q-2.md'), enviada)
  const { app, win } = await abrir()
  await bandeja(win, 'Beta')
  const q2 = win.locator('.resumen .pregunta[data-q="Q-2"]')
  await q2.getByRole('button', { name: 'Corregir' }).click()
  await q2.getByText('Notas', { exact: true }).click()
  await q2.getByRole('textbox', { name: 'Nota', exact: true }).fill('Lo pensé mejor.')
  // Se cierra enseguida: lo que esperaba para guardarse se guarda al cerrar.
  await app.close()
  expect(await respuestaQ2()).toBe(enviada)

  let r = await reabrirBeta()
  await expect(r.q2.locator('.cab-q')).toContainText('Corrigiendo, sin enviar')
  await expect(r.q2.getByRole('radio', { name: 'Notas' })).toBeChecked()
  await expect(r.q2.getByRole('textbox', { name: 'Nota', exact: true })).toHaveValue('Lo pensé mejor.')
  await expect(r.aviso).toHaveCount(0)
  await r.win.screenshot({ path: 'test-results/t336-corrigiendo.png' })
  await r.app.close()

  // Alguien la cambia con Iridium cerrada: las dos, hasta que elija.
  await writeFile(join(raiz, 'Beta', 'docs', 'respuestas', 'Q-2.md'), `${enviada}\nDe otra persona.\n`)
  r = await reabrirBeta()
  await expect(r.aviso.locator('.resumen-q')).toContainText('De otra persona.')
  await expect(r.q2.locator('.cab-q')).toContainText('Corrigiendo, sin enviar')
  await r.app.close()
  r = await reabrirBeta()
  await expect(r.aviso.locator('.resumen-q')).toContainText('De otra persona.')
  await expect(r.q2.getByRole('textbox', { name: 'Nota', exact: true })).toHaveValue('Lo pensé mejor.')
  await r.q2.getByRole('button', { name: 'Cancelar' }).click()
  await expect(r.aviso).toHaveCount(0)
  await expect(r.q2.locator('.cab-q')).toContainText('Respondida, sin procesar')
  await r.app.close()

  // Cancelada, no vuelve; corregida de nuevo y enviada, queda la nueva.
  r = await reabrirBeta()
  await expect(r.q2.locator('.cab-q')).toContainText('Respondida, sin procesar')
  await r.win.waitForTimeout(2000)
  await expect(r.aviso).toHaveCount(0)
  await r.q2.getByRole('button', { name: 'Corregir' }).click()
  await r.q2.getByText('Notas', { exact: true }).click()
  await r.app.close()
  r = await reabrirBeta()
  await r.q2.getByRole('button', { name: 'Enviar' }).click()
  await expect(r.q2.locator('.cab-q')).toContainText('Respondida, sin procesar')
  expect(await respuestaQ2()).toContain('B) Notas')
  await r.app.close()
  r = await reabrirBeta()
  await expect(r.q2.locator('.cab-q')).toContainText('Respondida, sin procesar')
  await expect(r.q2.locator('.resumen-q')).toContainText('Notas')
  await r.app.close()
})

test('la corrección que borró todo no pisa la que llega de afuera, con Iridium abierta o cerrada (T-336)', async () => {
  const pregunta = '# Q-3 — ¿La 1.2.0 anda?\n\n'
  const archivo = join(raiz, 'Gestor', 'docs', 'respuestas', 'Q-3.md')
  const { app, win } = await abrir()
  await bandeja(win, 'Gestor')
  const q3 = win.locator('.resumen .pregunta[data-q="Q-3"]')
  await q3.getByRole('button', { name: 'Corregir' }).click()
  await q3.locator('textarea').first().fill('')
  await win.waitForTimeout(1000)
  await writeFile(archivo, `${pregunta}La de otra persona.\n`)
  const aviso = q3.locator('.recuadro.aviso')
  await expect(aviso).toContainText('La de otra persona.', { timeout: 15_000 })
  await expect(aviso.getByRole('button', { name: 'Reemplazar con la mía' })).toBeDisabled()
  await app.close()

  const r = await abrir()
  const otra = r.win.locator('.resumen .pregunta[data-q="Q-3"]')
  const avisoOtra = otra.locator('.recuadro.aviso')
  await expect(avisoOtra).toContainText('La de otra persona.')
  const reemplazar = avisoOtra.getByRole('button', { name: 'Reemplazar con la mía' })
  await expect(reemplazar).toBeDisabled()
  await otra.locator('textarea').first().fill('Ahora sí.')
  await expect(reemplazar).toBeEnabled()
  expect(await readFile(archivo, 'utf8')).toBe(`${pregunta}La de otra persona.\n`)
  await otra.screenshot({ path: 'test-results/t336-vacia.png' })
  await r.app.close()
})

test('cancelar una corrección con un archivo que no cuenta no la deja «A medias» (T-336)', async () => {
  const archivo = join(raiz, 'Beta', 'docs', 'respuestas', 'Q-2.md')
  await mkdir(join(archivo, '..'), { recursive: true })
  await writeFile(archivo, '# Q-2 — ¿Por qué área empezamos?\n\n**Opción:** A) Archivos\n')
  const { app, win } = await abrir()
  await bandeja(win, 'Beta')
  const q2 = win.locator('.resumen .pregunta[data-q="Q-2"]')
  await q2.getByRole('button', { name: 'Corregir' }).click()
  await q2.getByText('Notas', { exact: true }).click()
  await win.waitForTimeout(1000)
  await app.close()
  const otra = '# Q-2 — ¿Con qué seguimos?\n\n**Opción:** A) Archivos\n'
  await writeFile(archivo, otra)
  const r = await reabrirBeta()
  await expect(r.aviso.locator('.archivo-q')).toHaveText(otra.trim())
  await r.q2.getByRole('button', { name: 'Cancelar' }).click()
  // La enviada ya no está: queda sin responder, con el aviso del archivo que hay (T-337).
  await expect(r.aviso).toContainText('Esta pregunta ya tiene un archivo de respuesta.')
  await expect(r.q2.getByRole('radio', { name: 'Notas' })).not.toBeChecked()
  await expect(r.q2.locator('.cab-q')).not.toContainText('A medias')
  expect(await respuestaQ2()).toBe(otra)
  await r.app.close()
})

test('sin nada escrito, el archivo que no cuenta se muestra y Enviar no lo pisa (T-337)', async () => {
  const otra = '# Q-2 — ¿Con qué seguimos?\n\n**Opción:** A) Archivos\n'
  const archivo = join(raiz, 'Beta', 'docs', 'respuestas', 'Q-2.md')
  await mkdir(join(archivo, '..'), { recursive: true })
  await writeFile(archivo, otra)
  const { app, win } = await abrir()
  await bandeja(win, 'Beta')
  const q2 = win.locator('.resumen .pregunta[data-q="Q-2"]')
  const aviso = q2.locator('.recuadro.aviso')
  await expect(aviso).toContainText('Esta pregunta ya tiene un archivo de respuesta.')
  await expect(aviso.locator('.archivo-q')).toHaveText(otra.trim())
  await expect(aviso.getByRole('button', { name: 'Reemplazar con la mía' })).toBeDisabled()
  await win.screenshot({ path: 'test-results/t337-archivo.png' })
  // Plegada, lo dice el encabezado.
  await q2.locator('.titulo-q').click()
  await expect(q2.locator('.cab-q')).toContainText('Su archivo no cuenta como respuesta')
  await win.screenshot({ path: 'test-results/t337-plegada.png' })
  await q2.locator('.titulo-q').click()
  // Con algo escrito, Enviar pregunta igual, y al reabrir siguen los dos.
  await q2.getByText('Notas', { exact: true }).click()
  await q2.getByRole('button', { name: 'Enviar' }).click()
  await win.waitForTimeout(3000)
  await expect(aviso).toContainText('Esta pregunta ya tiene un archivo de respuesta.')
  expect(await respuestaQ2()).toBe(otra)
  await app.close()
  const r = await reabrirBeta()
  await expect(r.aviso.locator('.archivo-q')).toHaveText(otra.trim())
  await expect(r.aviso).toContainText('Esta pregunta ya tiene un archivo de respuesta.')
  await expect(r.q2.getByRole('radio', { name: 'Notas' })).toBeChecked()
  await r.aviso.getByRole('button', { name: 'Reemplazar con la mía' }).click()
  await expect(r.q2.locator('.cab-q')).toContainText('Respondida, sin procesar')
  expect(await respuestaQ2()).toContain('B) Notas')
  // Ya enviada, alguien la cambia por algo que no cuenta; y si la arregla, se va solo.
  await writeFile(archivo, '')
  await expect(r.aviso).toContainText('el archivo está vacío', { timeout: 15_000 })
  await expect(r.q2.locator('.cab-q')).not.toContainText('Respondida')
  await writeFile(archivo, '# Q-2 — ¿Por qué área empezamos?\n\n**Opción:** A) Archivos\n')
  await expect(r.q2.locator('.cab-q')).toContainText('Respondida, sin procesar', { timeout: 15_000 })
  await expect(r.aviso).toHaveCount(0)
  await r.app.close()
})

test('lo escrito después de «Aprobar provisionalmente» es lo que reemplaza el archivo (T-337)', async () => {
  const archivo = join(raiz, 'Alfa', 'docs', 'respuestas', 'Q-8.md')
  await mkdir(join(archivo, '..'), { recursive: true })
  await writeFile(archivo, '')
  const { app, win } = await abrir()
  await bandeja(win, 'Alfa')
  const q8 = win.locator('.resumen .pregunta[data-q="Q-8"]')
  const reemplazar = q8.getByRole('button', { name: 'Reemplazar con la mía' })
  await expect(reemplazar).toBeDisabled()
  await q8.getByRole('button', { name: 'Aprobar provisionalmente' }).click()
  await expect(reemplazar).toBeEnabled()
  expect(await readFile(archivo, 'utf8')).toBe('')
  await q8.getByRole('checkbox', { name: 'Abre la app sin errores' }).check()
  await reemplazar.click()
  await expect(q8.locator('.cab-q')).toContainText('Respondida, sin procesar')
  const texto = await readFile(archivo, 'utf8')
  expect(texto).not.toContain('provisionalmente')
  expect(texto).toContain('- [ ] Clasifica en Pendientes')
  await app.close()
})

test('si el archivo se borra con el aviso a la vista, lo dice y se sigue con lo propio (T-335)', async () => {
  const { app, win, q2, archivo } = await q2AMedias()
  await writeFile(archivo, '# Q-2 — ¿Con qué seguimos?\n\n**Opción:** A) Archivos\n')
  const aviso = q2.locator('.recuadro.aviso')
  await expect(aviso.locator('.archivo-q')).toBeVisible({ timeout: 15_000 })
  await rm(archivo)
  await expect(aviso).toContainText('El archivo de la respuesta ya no está.', { timeout: 15_000 })
  await expect(aviso.locator('.archivo-q')).toHaveCount(0)
  await win.screenshot({ path: 'test-results/t335-borrado.png' })
  await aviso.getByRole('button', { name: 'Seguir con lo mío' }).click()
  await expect(aviso).toHaveCount(0)
  await q2.getByRole('button', { name: 'Enviar' }).click()
  await expect(q2.locator('.cab-q')).toContainText('Respondida, sin procesar')
  expect(await respuestaQ2()).toContain('B) Notas')
  await app.close()
})

test('Responder en la conversación y la Bandeja de entrada llevan a las preguntas del proyecto', async () => {
  const { app, win } = await abrir({ IRIDIUM_FALSO_PREGUNTA: '1' })
  await win.locator('.tarjeta', { hasText: 'Beta' }).click()
  const secciones = win.getByRole('navigation', { name: 'Secciones del proyecto' })
  await secciones.getByRole('button', { name: 'Frentes' }).click()
  await secciones.getByRole('button', { name: /^Bandeja de entrada/ }).click()
  await expect(win.locator('.zona-principal')).toHaveAttribute('aria-label', 'Beta')
  await expect(win.locator('.resumen .pregunta').first()).toBeVisible()

  await win.keyboard.press('Control+1')
  await win.locator('.tarjeta', { hasText: 'Gestor' }).click()
  await win.locator('.cab-conv').getByRole('button', { name: 'Continuar' }).click()
  await win.locator('.pedido').getByRole('button', { name: 'Responder' }).click()
  await expect(win.locator('.zona-principal')).toHaveAttribute('aria-label', 'Gestor')
  await expect(win.locator('.resumen .pregunta[data-q="Q-4"]')).toContainText(
    '¿La prueba del motor falso funciona?',
  )

  // R-98: respondida la pregunta que dejó el turno, la pestaña no la sigue contando.
  const pestana = win.locator('.barra-proyectos .proy', { hasText: 'Gestor' })
  await expect(pestana.locator('.cuenta')).toHaveText('1')
  await mkdir(join(raiz, 'Gestor', 'docs', 'respuestas'), { recursive: true })
  await writeFile(
    join(raiz, 'Gestor', 'docs', 'respuestas', 'Q-4.md'),
    '# Q-4 — ¿La prueba del motor falso funciona?\n\n**Opción:** A) Sí\n',
  )
  await expect(pestana.locator('.cuenta')).toHaveCount(0)
  await expect(pestana).toContainText('Terminada')
  await expect(pestana).not.toContainText('pregunta')
  await app.close()
})

test('T-296: «Citar» deja la pregunta citada en la conversación, sin enviar; también una respondida', async () => {
  const { app, win } = await abrir()
  await bandeja(win, 'Alfa')
  const citas = win.locator('.compositor .citado')
  const q7 = win.locator('.pregunta[data-q="Q-7"]')
  await q7.getByRole('button', { name: 'Citar Q-7 en la conversación' }).click()
  await expect(citas).toHaveCount(1)
  await expect(citas).toContainText('Pregunta')
  await expect(citas).toContainText('¿La miniatura muestra el modelo 3D o la textura plana?')
  // Citarla otra vez no la repite; otra pregunta se suma.
  await q7.getByRole('button', { name: 'Citar Q-7 en la conversación' }).click()
  await expect(citas).toHaveCount(1)
  await win
    .locator('.pregunta[data-q="Q-8"]')
    .getByRole('button', { name: 'Citar Q-8 en la conversación' })
    .click()
  await expect(citas).toHaveCount(2)
  await win.screenshot({ path: 'test-results/t296-citar-pregunta.png' })
  // Sale con lo escrito y el cuadro queda limpio.
  const mensaje = win.getByRole('textbox', { name: 'Mensaje para la IA' })
  await mensaje.fill('¿Qué conviene para la galería?')
  await mensaje.press('Enter')
  await expect(citas).toHaveCount(0)
  await expect(win.locator('.hilo .ficha.citado').first()).toContainText('Pregunta')
  await expect(win.locator('.hilo')).toContainText('¿Qué conviene para la galería?')
  await win.screenshot({ path: 'test-results/t296-citada-enviada.png' })
  await expect(win.locator('.barra-proyectos .proy', { hasText: 'Alfa' })).not.toContainText('Trabajando', {
    timeout: 15_000,
  })

  // Una respondida sin procesar también se cita (R-216).
  await bandeja(win, 'Gestor')
  const q3 = win.locator('.pregunta[data-q="Q-3"]')
  await expect(q3.locator('.cab-q')).toContainText('Respondida, sin procesar')
  await q3.getByRole('button', { name: 'Citar Q-3 en la conversación' }).click()
  await expect(win.locator('.compositor .citado')).toContainText('¿La 1.2.0 anda?')
  await app.close()
})

test('sin nada que responder: «Nada en tu bandeja»', async () => {
  await rm(join(raiz, 'Alfa'), { recursive: true })
  await rm(join(raiz, 'Beta'), { recursive: true })
  await rm(join(raiz, 'Gestor'), { recursive: true })
  await proyecto('Alfa', { '.proyecto.json': ficha, 'docs/estado.md': estado('(ninguna)') })
  const { app, win } = await abrir()
  await bandeja(win, 'Alfa')
  await expect(win.locator('[data-seccion="pendientes"]')).toContainText('Nada en tu bandeja')
  await app.close()
})
