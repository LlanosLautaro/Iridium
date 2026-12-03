// En paralelo, parte 2 (T-158, D-233, PA-5) con la app abierta y el motor falso: en Frentes, cada frente dice con qué
// otros puede ir a la vez según su «Toca», con cuáles no (y qué comparten) y cuáles todavía no lo dicen.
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
  await Promise.all(abiertas.map((a) => a.close().catch(() => {})))
  abiertas = []
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

test('cada frente dice con cuáles puede ir a la vez, con cuáles no y cuáles no dicen qué tocan (PA-5)', async () => {
  const { win } = await abrir()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await win
    .getByRole('navigation', { name: 'Secciones del proyecto' })
    .getByRole('button', { name: 'Frentes' })
    .click()
  const tablero = win.locator('[data-seccion="mapa"]')
  const columna = tablero.getByRole('tablist', { name: 'Frentes' })
  const nota = tablero.locator('.frente-mapa .a-la-vez')

  // Galería, el que cambió último: va con Búsqueda; con Avisos no (los dos tocan src/core/); Notas no dice qué toca.
  await expect(tablero.locator('.frente-mapa h2')).toHaveText('Galería')
  await expect(nota.locator('p')).toHaveText([
    'Puede ir a la vez con Búsqueda',
    // El resto va oculto para el lector de pantalla (paso 8): se ve «y 1 más» y se oye la ruta.
    'No va a la vez con Avisos: los dos tocan src/core/fotos.ts y 1 más: src/core/miniaturas.ts',
    'Sin saber qué toca: Notas',
  ])
  await expect(nota.locator('p', { hasText: 'Avisos' })).toHaveAttribute(
    'title',
    'src/core/fotos.ts\nsrc/core/miniaturas.ts',
  )
  await tablero.screenshot({ path: 'test-results/pa3-frentes.png' })

  // Búsqueda no choca con nadie.
  await columna.getByRole('tab', { name: 'Búsqueda', exact: true }).click()
  await expect(nota.locator('p')).toHaveText([
    'Puede ir a la vez con Galería y Avisos',
    'Sin saber qué toca: Notas',
  ])

  // Notas, sin «Toca»: lo dice en gris, una sola línea.
  await columna.getByRole('tab', { name: 'Notas', exact: true }).click()
  await expect(nota).toHaveText(/Todavía no se sabe con qué frentes puede ir a la vez/)
  await expect(nota).toHaveClass(/sin-toca/)
})
