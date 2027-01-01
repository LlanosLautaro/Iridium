// PA-I10 con la app abierta y el motor falso (T-197, D-284; el cartel, Q-419): con el avance solo apagado, **Enjambre**
// abre su cartel con el tope, lo lanza, mientras corre tocarlo pregunta si cerrarlo, toma el paso `sola` de Alfa y el de Beta a la vez, el botón dice cuántas trabajan y, al no
// quedar nada, termina con su aviso. Y el borde de la columna de los frentes se arrastra y se recuerda (R-162).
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

const leerJson = async (archivo: string) => JSON.parse(await readFile(join(datos, archivo), 'utf8'))

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  for (const nombre of ['Alfa', 'Beta']) {
    const archivos: Record<string, string> = {
      '.proyecto.json': ficha,
      'docs/README.md': '# Docs\n\n**Framework:** 2099-01-01\n',
      'docs/estado.md': ESTADO,
      'docs/trabajo.md': '# Trabajo\n',
      'docs/10-operacion.md': '# Operación\n',
      'docs/modulos/galeria/estado.md': GALERIA,
    }
    for (const [ruta, texto] of Object.entries(archivos)) {
      await mkdir(join(raiz, nombre, ruta, '..'), { recursive: true })
      await writeFile(join(raiz, nombre, ruta), texto)
    }
  }
  // El avance solo apagado: sin el enjambre no toma nada.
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

test('Enjambre: el cartel con el tope, toma Alfa y Beta a la vez y termina con su aviso', async () => {
  const { app, win } = await abrir()
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible()
  await win.waitForTimeout(2000)
  expect((await leerJson('arranques.json').catch(() => ({ momentos: [] }))).momentos).toEqual([])

  await win.getByRole('button', { name: 'Enjambre', exact: true }).click()
  const cuadro = win.getByRole('dialog', { name: '¿Lanzar el enjambre?' })
  await expect(cuadro).toBeVisible()
  const tope = cuadro.getByRole('spinbutton')
  await expect(tope).toHaveValue('4')
  // La vista previa: antes de lanzar, qué tomaría en cada proyecto.
  const vista = cuadro.getByRole('region', { name: 'Qué tomaría ahora' })
  await expect(vista.getByText('Puede tomar 2 cosas en 2 proyectos.')).toBeVisible({ timeout: 30_000 })
  await expect(vista.getByRole('listitem').filter({ hasText: 'Alfa' }).first()).toContainText(
    'Ver las fotos en una grilla',
  )
  await expect(vista.getByText('Galería · chico')).toHaveCount(2)
  // Fuera de 1 a 6, no se puede lanzar.
  await tope.fill('9')
  await expect(cuadro.getByRole('button', { name: 'Lanzar' })).toBeDisabled()
  await tope.fill('3')
  await win.screenshot({ path: 'test-results/pa10-cuadro.png' })
  await cuadro.getByRole('button', { name: 'Lanzar' }).click()
  await expect(cuadro).toHaveCount(0)

  // Toma los dos a la vez, con el avance apagado.
  await expect
    .poll(async () =>
      (await leerJson('arranques.json').catch(() => ({ momentos: [] }))).momentos.map(
        (m: { proyecto: { nombre: string } }) => m.proyecto.nombre,
      ),
    )
    .toEqual(expect.arrayContaining(['Alfa', 'Beta']))
  const corriendo = win.getByRole('button', { name: /Enjambre · 2 de 3/ })
  await expect(corriendo).toBeVisible()
  // Tocarlo pregunta si cerrarlo; Seguir no cambia nada.
  await corriendo.click()
  const cerrar = win.getByRole('alertdialog', { name: '¿Cerrar el enjambre?' })
  await expect(cerrar).toBeVisible()
  await expect(cerrar.getByRole('button', { name: 'Cerrar todas' })).toBeVisible()
  await expect(cerrar.getByRole('region', { name: 'Qué le queda por tomar' })).toBeVisible()
  await win.screenshot({ path: 'test-results/pa10-cerrar.png' })
  await cerrar.getByRole('button', { name: 'Seguir' }).click()
  await expect(cerrar).toHaveCount(0)
  // El tope quedó guardado.
  expect((await leerJson('config.json')).avanceSolo.enjambre).toBe(3)
  await win.screenshot({ path: 'test-results/pa10-trabajando.png' })

  // El motor falso termina enseguida y el paso no se marca hecho: no se repite y no queda nada; termina con su aviso.
  const aviso = win.getByText('El enjambre terminó: tomó 2 pasos', { exact: false })
  await expect(aviso).toBeVisible({ timeout: 90_000 })
  await expect(win.getByRole('button', { name: 'Enjambre', exact: true })).toBeVisible()
  await win.screenshot({ path: 'test-results/pa10-termino.png' })
  expect((await leerJson('arranques.json')).momentos).toHaveLength(2)

  // R-182: lanzado otra vez, no queda nada nuevo: no termina en silencio, dice por qué no tomó cada proyecto.
  await win
    .getByRole('region', { name: 'Proyectos' })
    .getByRole('button', { name: 'Cerrar el aviso' })
    .click()
  await win.getByRole('button', { name: 'Enjambre', exact: true }).click()
  // Antes de lanzarlo, la vista previa ya dice que no puede tomar nada y por qué.
  const otra = win.getByRole('dialog', { name: '¿Lanzar el enjambre?' })
  await expect(otra.getByText('No puede tomar nada: hay 2 cosas y ninguna puede ir ahora.')).toBeVisible({
    timeout: 30_000,
  })
  await expect(otra.getByText('ya se tomó en las últimas 12 horas', { exact: false })).toHaveCount(2)
  await win.screenshot({ path: 'test-results/pa11-vista-no-toma.png' })
  await otra.getByRole('button', { name: 'Lanzar' }).click()
  const porQue = win.getByText('El enjambre no tomó nada: Alfa y Beta: lo suyo ya se tomó hace poco.')
  await expect(porQue).toBeVisible({ timeout: 30_000 })
  await win.screenshot({ path: 'test-results/r182-por-que.png' })
  expect((await leerJson('arranques.json')).momentos).toHaveLength(2)
  await app.close()
})

test('el borde de la columna de los frentes se arrastra y se recuerda (R-162)', async () => {
  const { app, win } = await abrir()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await win
    .getByRole('navigation', { name: 'Secciones del proyecto' })
    .getByRole('button', { name: 'Frentes' })
    .click()
  const borde = win.getByRole('separator', { name: /Ancho de la columna de los frentes/ })
  await expect(borde).toBeVisible()
  const columna = win.getByRole('tablist', { name: 'Frentes' })
  const antes = (await columna.boundingBox())?.width ?? 0
  const caja = await borde.boundingBox()
  if (!caja) throw new Error('sin borde')
  await win.mouse.move(caja.x + 2, caja.y + 200)
  await win.mouse.down()
  await win.mouse.move(caja.x + 122, caja.y + 200, { steps: 6 })
  await win.mouse.up()
  await expect.poll(async () => (await columna.boundingBox())?.width ?? 0).toBeGreaterThan(antes + 100)
  await expect.poll(async () => (await leerJson('config.json')).anchoColumnaFrentes).toBeGreaterThan(380)
  // Con las flechas también, y doble clic vuelve al de entrada.
  await borde.focus()
  const arrastrado = Number(await borde.getAttribute('aria-valuenow'))
  await win.keyboard.press('ArrowLeft')
  // La flecha corre el borde: el doble clic tiene que caer donde quedó, no donde estaba.
  await expect(borde).toHaveAttribute('aria-valuenow', String(arrastrado - 20))
  await borde.dblclick()
  await expect.poll(async () => (await leerJson('config.json')).anchoColumnaFrentes).toBe(280)
  await win.screenshot({ path: 'test-results/pa10-borde-frentes.png' })
  await app.close()
})
