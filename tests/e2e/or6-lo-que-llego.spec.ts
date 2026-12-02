// T-148 (D-215) con la app abierta y el motor falso: si mientras la IA trabaja el usuario responde una pregunta,
// Iridium se lo avisa a la IA al terminar el turno y la conversación lo muestra en una línea gris.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, _electron as electron, expect, type Page, test } from '@playwright/test'

let raiz: string
let datos: string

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

**Última actualización:** 2026-12-02

## Hito actual
7 — Construcción — en curso

## Progreso de hitos
| # | Hito | Estado | Documento |
|---|---|---|---|
| 7 | Construcción | en curso | |

## Preguntas abiertas
- **Q-1 — ¿Lista o grilla?**
  Tipo: decisión
  Contexto: la pantalla principal.
  Opciones: A) Lista (recomendada: entra más) · B) Grilla

## Próximo paso
Seguir.
`

async function abrir(): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_FALSO_PASO_MS: '60',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return { app, win }
}

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  const alfa = join(raiz, 'Alfa')
  await mkdir(join(alfa, 'docs', 'respuestas'), { recursive: true })
  await writeFile(join(alfa, '.proyecto.json'), ficha)
  await writeFile(join(alfa, 'docs', 'estado.md'), ESTADO)
  await writeFile(join(alfa, 'docs', 'README.md'), '# Docs\n\n**Framework:** 2026-12-02\n')
  await writeFile(join(alfa, 'docs', 'trabajo.md'), '# Trabajo\n')
})

test.afterEach(async () => {
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

test('una respuesta que llega mientras la IA trabaja se le avisa al terminar el turno', async () => {
  const { app, win } = await abrir()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  const campo = win.getByRole('textbox', { name: 'Mensaje para la IA' })
  // «lento»: la IA falsa tarda diez veces más, y mientras tanto el usuario responde Q-1.
  await campo.fill('Seguí, lento')
  await campo.press('Enter')
  await expect(campo).toHaveValue('')
  await writeFile(
    join(raiz, 'Alfa', 'docs', 'respuestas', 'Q-1.md'),
    '# Q-1 — ¿Lista o grilla?\n\n**Opción:** A) Lista (recomendada: entra más)\n',
  )
  const llego = win.locator('.linea-aviso.llego')
  await expect(llego).toHaveText('Iridium le avisó que llegó Q-1 mientras trabajaba', { timeout: 30_000 })
  await expect(win.locator('.barra-proyectos .proy', { hasText: 'Alfa' })).toContainText('Terminada', {
    timeout: 30_000,
  })
  // Una sola vez por mensaje del usuario, y no aparece como un mensaje suyo.
  await expect(llego).toHaveCount(1)
  await expect(win.locator('.turno.usuario')).toHaveCount(1)
  await win.screenshot({ path: 'test-results/or6-lo-que-llego.png' })
  await app.close()
})
