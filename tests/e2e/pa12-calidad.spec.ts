// La calidad de PA-I12 (paso 8, 2026-12-13) con la app abierta y el motor falso: la ruta del hito en curso en el Mapa,
// con el teclado y el lector de pantalla. Cada paso dice si está hecho, descartado o es el que sigue (lo que el
// camino muestra con el color); «Te espera» se alcanza con Tab y Enter lleva a la Bandeja; con el 5 y el 6 a la vez,
// las dos rutas.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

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
const README =
  '# Docs\n\n**Framework:** 2026-12-10 · Los hitos tienen ruta y los frentes se abren en cualquier hito\n'
const estado = (hito: string, filas: string, preguntas = '(ninguna)') => `# Estado del proyecto

## Hito actual
${hito}

## Progreso de hitos
| # | Hito | Estado | Documento |
|---|---|---|---|
${filas}

## Preguntas abiertas
${preguntas}

## Próximo paso
Seguir.
`

const UX = `# UX

## Ruta
- [x] Las preguntas del hito (Q-12)
- [-] Un tablero aparte
- [ ] Las historias de usuario de lo Must (mediano, sola)
- [ ] Repasar con vos los flujos (Q-15)
- [ ] El visto bueno del portón

## Portón
- [ ] Historias escritas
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
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return { app, win }
}

async function alMapa(win: Page, nombre: string) {
  await win.locator('.tarjeta', { hasText: nombre }).click()
  await win
    .getByRole('navigation', { name: 'Secciones del proyecto' })
    .getByRole('button', { name: 'Frentes' })
    .click()
  return win.locator('[data-seccion="mapa"]').getByRole('region', { name: 'Hitos' })
}

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  await proyecto('Alfa', {
    '.proyecto.json': ficha,
    'docs/README.md': README,
    'docs/estado.md': estado(
      '4 — UX — en curso',
      '| 3 | Investigación de dominio | hecho | `03-investigacion.md` |\n| 4 | UX | en curso | `04-ux.md` |',
      '- **Q-15 — Repasá los flujos**\n  Tipo: tarea\n  - [ ] Los leíste',
    ),
    'docs/trabajo.md': '# Trabajo\n',
    'docs/03-investigacion.md': '# Investigación\n',
    'docs/04-ux.md': UX,
  })
  await proyecto('Beta', {
    '.proyecto.json': ficha,
    'docs/README.md': README,
    'docs/estado.md': estado(
      '5 — Arquitectura técnica — en curso',
      '| 5 | Arquitectura técnica | en curso | `05-arquitectura.md` |\n| 6 | UI | en curso | `06-ui.md` |',
    ),
    'docs/trabajo.md': '# Trabajo\n',
    'docs/05-arquitectura.md':
      '# Arquitectura\n\n## Ruta\n- [ ] Elegir el stack (mediano, sola)\n- [ ] El visto bueno del portón\n',
    'docs/06-ui.md':
      '# UI\n\n## Ruta\n- [ ] Los tokens del design system (chico, sola)\n- [ ] El visto bueno del portón\n',
  })
})

test.afterEach(async () => {
  await cerrarAbiertas()
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

test('la ruta del hito con el lector de pantalla y el teclado', async () => {
  const { app, win } = await abrir()
  const hitos = await alMapa(win, 'Alfa')
  const camino = hitos.locator('.camino')
  await expect(camino.locator('.tramo.rama .nombre-tramo')).toHaveText([
    'Las preguntas del hito',
    'Un tablero aparte',
    'Las historias de usuario de lo Must',
    'Repasar con vos los flujos',
    'El visto bueno del portón',
  ])
  // Lo que el camino dice con el color, el lector lo oye después del nombre (un texto que no se ve); en un botón,
  // además, como su descripción al llegar con Tab. El nombre queda igual.
  const lector = (nombre: string) =>
    camino
      .locator('.tramo', { has: win.locator('.nombre-tramo', { hasText: nombre }) })
      .locator('.solo-lector')
  await expect(lector('Las preguntas del hito')).toHaveText(', hecho')
  await expect(lector('Un tablero aparte')).toHaveText(', descartado')
  await expect(lector('Las historias de usuario de lo Must')).toHaveCount(0)
  await expect(lector('Repasar con vos los flujos')).toHaveCount(0)
  await expect(lector('El visto bueno del portón')).toHaveCount(0)
  // Los hitos son botones (abren su documento): con Tab, el estado llega como su descripción.
  const investigacion = camino.getByRole('button', { name: 'Investigación de dominio', exact: true })
  await expect(investigacion).toHaveAccessibleDescription(/hecho/)
  await expect(camino.getByRole('button', { name: 'UX', exact: true })).toHaveAccessibleDescription(
    /es el que sigue/,
  )
  // Con el teclado: del hito, Tab llega a «Te espera · Q-15» (los pasos del hito no abren nada: no se detiene en
  // ellos) y Enter lleva a la Bandeja.
  await camino.getByRole('button', { name: 'UX', exact: true }).focus()
  await win.keyboard.press('Tab')
  await expect(camino.getByRole('button', { name: 'Te espera · Q-15' })).toBeFocused()
  await win.screenshot({ path: 'test-results/pa12-calidad-hito.png' })
  await win.keyboard.press('Enter')
  await expect(win.locator('[data-seccion="pendientes"]')).toBeVisible()
  await app.close()
})

test('el 5 y el 6 a la vez: el Mapa muestra las dos rutas', async () => {
  const { app, win } = await abrir()
  const hitos = await alMapa(win, 'Beta')
  await expect(hitos.locator('.camino .tramo.rama .nombre-tramo')).toHaveText([
    'Elegir el stack',
    'El visto bueno del portón',
    'Los tokens del design system',
    'El visto bueno del portón',
  ])
  await win.screenshot({ path: 'test-results/pa12-calidad-5-y-6.png' })
  await app.close()
})
