// El robot de la tarjeta (R-196): en la grilla, el proyecto con algo que el avance solo puede tomar lleva el robot, y
// al pasar el mouse dice qué. Alfa tiene un paso «sola»; Beta, lo mismo pero con el avance solo apagado en el proyecto;
// Gamma tiene un paso sin tamaño: lo que toma es la revisión, que se lo pone.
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
- [x] Importar las fotos de una carpeta (chico, sola)
- [ ] Ver las fotos en una grilla (chico, sola)
`

async function abrir(): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_FALSO_PASO_MS: '60',
    IRIDIUM_FALSO_PERIODO: 'cerrado',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  abiertas.push(app)
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return { app, win }
}

// Gamma: lo que sigue no dice su tamaño, así que no va solo; la revisión del avance solo se lo pone.
const SIN_SOLA = GALERIA.replace(
  'Ver las fotos en una grilla (chico, sola)',
  'Ver las fotos en una grilla (Q-1)',
)

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  for (const nombre of ['Alfa', 'Beta', 'Gamma']) {
    const archivos: Record<string, string> = {
      '.proyecto.json': ficha,
      'docs/README.md': '# Docs\n\n**Framework:** 2099-01-01\n',
      'docs/estado.md': ESTADO,
      'docs/trabajo.md': '# Trabajo\n',
      'docs/10-operacion.md': '# Operación\n',
      'docs/modulos/galeria/estado.md': nombre === 'Gamma' ? SIN_SOLA : GALERIA,
    }
    for (const [ruta, texto] of Object.entries(archivos)) {
      await mkdir(join(raiz, nombre, ruta, '..'), { recursive: true })
      await writeFile(join(raiz, nombre, ruta), texto)
    }
  }
  await writeFile(
    join(datos, 'config.json'),
    JSON.stringify({
      version: 1,
      raiz,
      avanceSolo: {
        prendido: false,
        horario: null,
        minutosSinUsar: 10,
        libre: 0,
        semana: 100,
        tamanos: ['chico', 'mediano', 'grande'],
        aLaVez: 1,
        soloSinUsar: true,
      },
      avanceApagado: { proyectos: [join(raiz, 'Beta')], frentes: [] },
    }),
  )
})

test.afterEach(async () => {
  await cerrarAbiertas()
  await Promise.all(abiertas.map((a) => a.close().catch(() => {})))
  abiertas = []
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

test('R-196: la tarjeta con algo para avanzar solo lleva el robot, y dice qué', async () => {
  const { win } = await abrir()
  const tarjeta = (n: string) => win.locator('.tarjeta', { hasText: n })
  await expect(tarjeta('Alfa')).toBeVisible()
  const robot = tarjeta('Alfa').locator('.robot-t')
  await expect(robot).toBeVisible({ timeout: 30_000 })
  await expect(robot).not.toHaveClass(/espera/)
  await expect(robot).toHaveAttribute('title', 'La IA puede avanzar sola:\n· Ver las fotos en una grilla')
  await expect(tarjeta('Alfa')).toHaveAttribute('aria-label', /la IA puede avanzar sola/)
  await expect(tarjeta('Beta').locator('.robot-t')).toHaveCount(0)
  await expect(tarjeta('Gamma').locator('.robot-t')).toHaveAttribute(
    'title',
    /Revisar las ideas y los frentes/,
  )
  await win.screenshot({ path: 'tools/salida/r196-grilla.png' })
  await tarjeta('Alfa').screenshot({ path: 'tools/salida/r196-tarjeta.png' })
})
