// En paralelo, parte 2 (T-158, D-233, PA-5) con la app abierta y el motor falso. Desde R-204 el frente ya no lista con
// cuáles puede ir a la vez: Iridium usa el «Toca» por su cuenta.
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

## Módulos
| Frente | Tipo | Paso | Estado |
|---|---|---|---|
| Galería (\`modulos/galeria/estado.md\`) | sección | 7. Construcción | en curso |
| Avisos (\`modulos/avisos/estado.md\`) | sección | en operación | hecho |
| Búsqueda (\`modulos/busqueda/estado.md\`) | sección | 7. Construcción | en curso |
| Notas (\`modulos/notas/estado.md\`) | sección | en operación | hecho |
| Viejo (\`modulos/viejo/estado.md\`) | sección | en operación | hecho |

## Preguntas abiertas
(ninguna)

## Próximo paso
Seguir con la Galería.
`

const modulo = (nombre: string, fecha: string, toca: string | null, ruta: string) =>
  [
    `# Estado del módulo: ${nombre}`,
    '',
    `**Última actualización:** ${fecha}`,
    ...(toca === null ? [] : [`**Toca:** ${toca}`]),
    '',
    '## Ruta',
    ruta,
    '',
  ].join('\n')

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
  const archivos: Record<string, string> = {
    '.proyecto.json': ficha,
    'docs/README.md': '# Docs\n\n**Framework:** 2026-12-02\n',
    'docs/estado.md': ESTADO,
    'docs/trabajo.md': '# Trabajo\n',
    'docs/10-operacion.md': '# Operación\n',
    'docs/modulos/galeria/estado.md': modulo(
      'Galería',
      '2026-12-02',
      '`src/galeria/` · `src/core/fotos.ts` · `src/core/miniaturas.ts`',
      '- [ ] Ver las fotos en una grilla (mediano)',
    ),
    'docs/modulos/avisos/estado.md': modulo(
      'Avisos',
      '2026-12-01',
      '`src/avisos/` · `src/core/`',
      '- [ ] Sonar al terminar (chico)',
    ),
    'docs/modulos/busqueda/estado.md': modulo(
      'Búsqueda',
      '2026-11-30',
      '`src/busqueda/` · `tests/busqueda.test.ts`',
      '- [ ] Buscar por nombre (mediano)',
    ),
    'docs/modulos/notas/estado.md': modulo('Notas', '2026-11-29', null, '- [ ] Notas con fecha (chico)'),
    // Sin nada por hacer: archivado, no cuenta.
    'docs/modulos/viejo/estado.md': modulo('Viejo', '2026-11-01', '`src/galeria/`', '- [x] Hecho'),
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

test('el frente no lista con cuáles puede ir a la vez: Iridium lo maneja solo (R-204)', async () => {
  const { win } = await abrir()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await win
    .getByRole('navigation', { name: 'Secciones del proyecto' })
    .getByRole('button', { name: 'Frentes' })
    .click()
  const tablero = win.locator('[data-seccion="mapa"]')
  await expect(tablero.locator('.frente-mapa h2')).toHaveText('Galería')
  await expect(
    tablero.getByText(/a la vez con|Sin saber qué toca|Todavía no se sabe con qué frentes/),
  ).toHaveCount(0)
  await tablero.screenshot({ path: 'test-results/pa3-frentes.png' })
})
