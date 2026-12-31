// OA-I2 con la app abierta (frente OpenAI, D-244): en Ajustes › Capacidades › Avance solo, «Trabaja con» aparece con
// Codex; con «la IA de cada proyecto», el avance solo toma el paso de Alfa (que eligió un modelo de Codex) con Codex y
// la conversación lo dice debajo del título. Con el motor falso y un Codex falso (IRIDIUM_FALSO_CODEX=1).
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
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

## Módulos
| Frente | Tipo | Paso | Estado |
|---|---|---|---|
| Galería (\`modulos/galeria/estado.md\`) | sección | 7. Construcción | en curso |

## Preguntas abiertas
(ninguna)

## Próximo paso
Seguir con la Galería.
`

const GALERIA = `# Estado del módulo: Galería

**Última actualización:** 2026-11-20

## Ruta
- [ ] Ver las fotos en una grilla (chico, sola)
`

const avance = {
  prendido: true,
  horario: null,
  minutosSinUsar: 10,
  libre: 0,
  semana: 100,
  tamanos: ['chico', 'mediano', 'grande'],
  aLaVez: 1,
  soloSinUsar: true,
}

async function abrir(): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_FALSO_CODEX: '1',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_FALSO_PASO_MS: '60',
    IRIDIUM_FALSO_PERIODO: 'cerrado',
    IRIDIUM_AVANCE_SIN_USAR: '2',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  abiertas.push(app)
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return { app, win }
}

const leerJson = async (archivo: string) => JSON.parse(await readFile(join(datos, archivo), 'utf8'))

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  const archivos: Record<string, string> = {
    '.proyecto.json': ficha,
    'docs/README.md': '# Docs\n\n**Framework:** 2099-01-01\n',
    'docs/estado.md': ESTADO,
    'docs/trabajo.md': '# Trabajo\n',
    'docs/10-operacion.md': '# Operación\n',
    'docs/modulos/galeria/estado.md': GALERIA,
  }
  for (const [ruta, texto] of Object.entries(archivos)) {
    await mkdir(join(raiz, 'Alfa', ruta, '..'), { recursive: true })
    await writeFile(join(raiz, 'Alfa', ruta), texto)
  }
})

test.afterEach(async () => {
  await cerrarAbiertas()
  await Promise.all(abiertas.map((a) => a.close().catch(() => {})))
  abiertas = []
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

test('Ajustes: «Trabaja con» elige el modelo del avance, de Claude o de Codex (D-252)', async () => {
  await writeFile(
    join(datos, 'config.json'),
    JSON.stringify({
      version: 1,
      raiz,
      avanceSolo: { ...avance, prendido: true, horario: { desde: '23:00', hasta: '23:01' } },
    }),
  )
  const { app, win } = await abrir()
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible()
  await win.keyboard.press('Control+,')
  const dialogo = win.getByRole('dialog')
  await dialogo.getByRole('button', { name: 'Capacidades', exact: true }).click()
  const menu = dialogo.getByRole('combobox', { name: 'Trabaja con' })
  await expect(menu).toHaveValue('')
  await expect(menu.locator('optgroup[label="OpenAI · Codex"] option')).toHaveText(['GPT falso mini'])
  await menu.selectOption({ label: 'GPT falso mini' })
  await expect
    .poll(async () => (await leerJson('config.json')).avanceSolo.modelo)
    .toBe('codex:gpt-falso-mini')
  await expect(dialogo).toContainText('todos los proyectos trabajan con Codex')
  await menu.scrollIntoViewIfNeeded()
  await win.screenshot({ path: 'test-results/oa2-ajustes.png' })
  await app.close()
})

test('con un modelo de Codex para el avance, el paso de Alfa (con uno de Claude) avanza con Codex (D-252)', async () => {
  const alfa = join(raiz, 'Alfa')
  await writeFile(
    join(datos, 'config.json'),
    JSON.stringify({
      version: 1,
      raiz,
      avanceSolo: { ...avance, modelo: 'codex:gpt-falso-mini' },
      ajustesIa: { [alfa]: { modelo: 'claude-falso', esfuerzo: null } },
    }),
  )
  const { app, win } = await abrir()
  const pestanas = win.getByRole('tablist', { name: 'Proyectos abiertos' })
  await expect(pestanas.getByText('Alfa')).toBeVisible({ timeout: 20_000 })
  await expect
    .poll(async () => (await leerJson('arranques.json').catch(() => ({ momentos: [] }))).momentos)
    .toEqual([
      expect.objectContaining({
        momento: 'avance',
        ia: 'codex',
        paso: expect.objectContaining({ texto: 'Ver las fotos en una grilla' }),
      }),
    ])
  await expect(pestanas).toContainText('Terminada', { timeout: 15_000 })

  const aviso = win.getByRole('status', { name: 'Lo que hizo Iridium mientras no estabas' })
  await expect(aviso).toContainText('avanzó «Ver las fotos en una grilla»')
  await aviso.getByRole('button', { name: 'Abrir Alfa' }).click()
  await expect(win.locator('.cab-conv .nombre-conv')).toContainText('con Codex')
  await expect(win.getByText('para avanzar sola', { exact: false })).toBeVisible()
  await win.screenshot({ path: 'test-results/oa2-conversacion.png' })
  await app.close()
})
