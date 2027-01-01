// T-262 y T-277 con la app abierta y el motor falso: una prueba que pasó por el evaluador aparte (D-341) cita su informe
// en `Comprobado:`, pero la Bandeja no lo muestra (D-356): quedan solo las casillas del usuario.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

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
  await cerrarAbiertas()
  await Promise.all(abiertas.map((a) => a.close().catch(() => {})))
  abiertas = []
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

test('la prueba que pasó por el evaluador muestra solo tus casillas (D-356)', async () => {
  const { win } = await abrir()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await win
    .getByRole('navigation', { name: 'Secciones del proyecto' })
    .getByRole('button', { name: /^Bandeja de entrada/ })
    .click()
  const q7 = win.locator('[data-q="Q-7"]').first()
  await expect(q7.locator('.punto-q')).toHaveCount(2)
  // Nada del informe: ni quién lo comprobó, ni sus criterios, ni sus capturas, ni el rótulo de lo que te toca.
  await expect(q7.locator('.comprobado-q')).toHaveCount(0)
  await expect(q7).not.toContainText('Lo comprobó')
  await expect(q7).not.toContainText('Lo que te toca a ti')
  await expect(q7).not.toContainText('Crear una nota la deja en la lista')
  await expect(q7.locator('img')).toHaveCount(0)
  await q7.scrollIntoViewIfNeeded()
  await win.screenshot({ path: 'test-results/t277-solo-casillas.png' })
})
