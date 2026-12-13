// T-262 con la app abierta y el motor falso: una prueba que pasó por el evaluador aparte (D-341) muestra en la Bandeja
// lo que ya comprobó otra IA, a la vista: quién, cuántos criterios andan, cada uno con su marca y sus capturas, que un
// clic agranda con ← →; «Ver el informe» lo abre en Docs. Las casillas del usuario quedan en lo que necesita su ojo.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, _electron as electron, expect, type Page, test } from '@playwright/test'

let raiz: string
let datos: string
let abiertas: ElectronApplication[] = []

const ficha = JSON.stringify({
  version: 1,
  descripcion: 'Un proyecto',
  estado: 'en-desarrollo',
  etiquetas: [],
  icono: null,
  archivado: false,
  reemplazadoPor: null,
})

const ESTADO = `# Estado del proyecto

## Hito actual
10 — Operación — en curso

## Progreso de hitos
| # | Hito | Estado | Documento |
|---|---|---|---|
| 10 | Operación | en curso | \`10-operacion.md\` |

## Preguntas abiertas
- **Q-7 — Probá el editor de notas**
  Tipo: prueba
  Contexto: con la próxima versión.
  Comprobado: \`evidencia/I-3.md\`
  - [ ] Escribir una nota se siente cómodo
  - [ ] En tu celular, la nota llega

## Próximo paso
Seguir.
`

const INFORME = `# Comprobado — I-3 · El editor de notas
**Quién:** otra IA (un subagente de Claude que no hizo el trabajo)
**Fecha:** 2026-12-13
**Cómo:** \`pnpm e2e\`, con el motor falso

- [x] Crear una nota la deja en la lista — \`evidencia/I-3/lista.png\`
- [x] La nota sigue ahí al cerrar y abrir — \`evidencia/I-3/reabierta.png\`
- [x] Borrar pide confirmación — \`evidencia/I-3/borrar.png\`
- [x] Buscar encuentra la nota — \`evidencia/I-3/buscar.png\`, \`evidencia/I-3/buscar-2.png\`
- [-] Escribir se siente cómodo — necesita tu ojo: va en la prueba
- [-] La nota llega al celular — necesita tu celular
`

async function abrir(): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  abiertas.push(app)
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return { app, win }
}

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  const docs = join(raiz, 'Alfa', 'docs')
  await mkdir(join(docs, 'evidencia', 'I-3'), { recursive: true })
  await writeFile(join(raiz, 'Alfa', '.proyecto.json'), ficha)
  await writeFile(join(docs, 'README.md'), '# Docs\n\n**Framework:** 2026-12-09\n')
  await writeFile(join(docs, 'estado.md'), ESTADO)
  await writeFile(join(docs, '10-operacion.md'), '# Operación\n')
  await writeFile(join(docs, 'evidencia', 'I-3.md'), INFORME)
})

test.afterEach(async () => {
  await Promise.all(abiertas.map((a) => a.close().catch(() => {})))
  abiertas = []
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

test('la prueba muestra lo que ya comprobó otra IA, con sus capturas (T-262)', async () => {
  const { win } = await abrir()
  // Las capturas del «evaluador»: dos de la app misma, como las sacaría él.
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible()
  const evidencia = join(raiz, 'Alfa', 'docs', 'evidencia', 'I-3')
  await writeFile(join(evidencia, 'lista.png'), await win.screenshot())
  const tarjeta = await win.locator('.tarjeta', { hasText: 'Alfa' }).screenshot()
  for (const n of ['reabierta', 'borrar', 'buscar', 'buscar-2'])
    await writeFile(join(evidencia, `${n}.png`), tarjeta)
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await win
    .getByRole('navigation', { name: 'Secciones del proyecto' })
    .getByRole('button', { name: /^Bandeja de entrada/ })
    .click()
  const q7 = win.locator('[data-q="Q-7"]').first()

  // Quién lo comprobó y cuánto anda, a la vista; cada criterio con su marca y su porqué.
  const comprobado = q7.locator('.comprobado-q')
  await expect(comprobado.locator('.cab-citado')).toContainText('Lo comprobó otra IA')
  await expect(comprobado.locator('.cab-citado')).toContainText('4 de 4 andan · 2 quedan para ti')
  // Lo que no pudo comprobar no se repite arriba: es lo que te toca, en tus casillas (lo vio el evaluador de PR-I4).
  await expect(comprobado.locator('.criterio-comprobado')).toHaveCount(4)
  await expect(q7.locator('.te-toca')).toHaveText('Lo que te toca a ti')
  // Las capturas en un mosaico de cuatro, como un álbum en un chat (R-202): la última cuenta las que no entran.
  const galeria = comprobado.locator('.galeria-comprobado')
  await expect(galeria.locator('.foto')).toHaveCount(4)
  await expect(galeria.locator('.mas-fotos')).toHaveText('+1')
  await expect(comprobado.locator('[data-captura="evidencia/I-3/lista.png"] img')).toBeVisible()
  await expect(q7.locator('.punto-q')).toHaveCount(2)
  await comprobado.scrollIntoViewIfNeeded()
  await win.screenshot({ path: 'test-results/t262-comprobado.png' })

  // Un clic agranda la captura; → pasa a la otra; Esc cierra.
  await q7.getByRole('button', { name: 'Agrandar la captura: Crear una nota la deja en la lista' }).click()
  const grande = win.getByRole('dialog', { name: 'Crear una nota la deja en la lista' })
  await expect(grande).toContainText('1 de 5')
  await win.waitForTimeout(500)
  await win.screenshot({ path: 'test-results/t262-captura-grande.png' })
  await grande.getByRole('button', { name: 'Siguiente' }).click()
  await expect(win.getByRole('dialog', { name: 'La nota sigue ahí al cerrar y abrir' })).toBeVisible()
  await win.keyboard.press('Escape')
  await expect(win.getByRole('dialog')).toHaveCount(0)
  // Cada criterio con captura la abre desde su renglón.
  await comprobado.getByRole('button', { name: 'Ver la captura: Buscar encuentra la nota' }).click()
  await expect(win.getByRole('dialog', { name: 'Buscar encuentra la nota' })).toContainText('4 de 5')
  await win.keyboard.press('Escape')

  // «Ver el informe» lo abre en Docs.
  await comprobado.getByRole('button', { name: 'Ver el informe' }).click()
  await expect(win.getByText('Comprobado — I-3 · El editor de notas').first()).toBeVisible()
})
