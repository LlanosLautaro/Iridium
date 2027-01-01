// La primera tanda de la auditoría (E-182), con la app abierta y el motor falso: un mensaje no redibuja la conversación
// entera (T-417), un error se lee sin texto de máquina (T-418), git se consulta una vez y solo a la vista (T-419) y lo
// de otro proyecto no relee ni redibuja las preguntas de este (T-420). Cuenta pedidos y dibujos, no tiempos.
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

let raiz: string
let datos: string
let app: ElectronApplication
let win: Page

const ficha = JSON.stringify({
  version: 1,
  descripcion: 'Un proyecto',
  estado: 'en-desarrollo',
  etiquetas: [],
  icono: null,
  archivado: false,
  reemplazadoPor: null,
})
const estado = (n: number) => `# Estado del proyecto

## Hito actual
10 — Operación — en curso

## Preguntas abiertas
${Array.from({ length: n }, (_, i) => `- **Q-${i + 1} — Elegí el color ${i + 1}**\n  Tipo: decisión\n  Opciones: A) Verde · B) Gris\n`).join('')}
## Próximo paso
Seguir.
`
const escribirEstado = (nombre: string, n: number) =>
  writeFile(join(raiz, nombre, 'docs', 'estado.md'), estado(n))

type Cuenta = Record<string, number>
const veces = () =>
  app.evaluate(() => {
    const g = globalThis as unknown as { __veces: Cuenta }
    const v = g.__veces
    g.__veces = {}
    return v
  })
const dibujos = () =>
  win.evaluate(() => {
    const w = window as unknown as { __dibujos: Cuenta }
    const d = w.__dibujos
    w.__dibujos = {}
    return d
  })
const seccion = (nombre: string) =>
  win
    .getByRole('navigation', { name: 'Secciones del proyecto' })
    .getByRole('button', { name: nombre })
    .first()

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  for (const nombre of ['Alfa', 'Beta']) {
    await mkdir(join(raiz, nombre, 'docs'), { recursive: true })
    await writeFile(join(raiz, nombre, '.proyecto.json'), ficha)
    await writeFile(join(raiz, nombre, 'leeme.txt'), 'hola')
    await escribirEstado(nombre, 3)
  }
  const git = (...a: string[]) =>
    execFileSync('git', ['-c', 'user.name=a', '-c', 'user.email=a@a', ...a], {
      cwd: join(raiz, 'Alfa'),
      windowsHide: true,
    })
  git('init', '-q')
  git('config', 'core.autocrlf', 'false')
  git('add', '-A')
  git('commit', '-q', '-m', 'uno')
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_FALSO_PASO_MS: '2',
    IRIDIUM_REVISION: 'no',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  app = await electron.launch({ args: ['.'], env })
  win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  // Cuenta cada pedido de la ventana y cada componente que React vuelve a correr.
  await app.evaluate(({ ipcMain }) => {
    const g = globalThis as unknown as { __veces: Cuenta }
    g.__veces = {}
    const mapa = (ipcMain as unknown as { _invokeHandlers: Map<string, (...a: unknown[]) => unknown> })
      ._invokeHandlers
    for (const [canal, f] of mapa)
      mapa.set(canal, (...a) => {
        g.__veces[canal] = (g.__veces[canal] ?? 0) + 1
        return f(...a)
      })
  })
  await win.addInitScript(() => {
    type Fibra = {
      alternate: Fibra | null
      child: Fibra | null
      sibling: Fibra | null
      flags: number
      type: unknown
    }
    const w = window as unknown as { __dibujos: Cuenta; __REACT_DEVTOOLS_GLOBAL_HOOK__: unknown }
    w.__dibujos = {}
    const nombre = (t: unknown): string | null => {
      if (typeof t === 'function') return t.name
      const de = (t as { type?: unknown } | null)?.type
      return typeof de === 'function' ? de.name : null
    }
    const mirar = (f: Fibra | null) => {
      for (let x = f; x; x = x.sibling) {
        // Al armar la app, el nombre de un componente memorizado sale con un número atrás.
        const n = nombre(x.type)?.replace(/\$?\d+$/, '')
        if (n && (!x.alternate || x.flags & 1)) w.__dibujos[n] = (w.__dibujos[n] ?? 0) + 1
        if (!x.alternate || x.child !== x.alternate.child) mirar(x.child)
      }
    }
    w.__REACT_DEVTOOLS_GLOBAL_HOOK__ = {
      supportsFiber: true,
      renderers: new Map(),
      inject: () => 1,
      checkDCE: () => {},
      onScheduleFiberRoot: () => {},
      onPostCommitFiberRoot: () => {},
      onCommitFiberUnmount: () => {},
      onCommitFiberRoot: (_: number, r: { current: Fibra }) => {
        if (r.current.child !== r.current.alternate?.child) mirar(r.current.child)
      },
    }
  })
  await win.reload()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await expect(win.locator('.pregunta')).toHaveCount(3)
})

test.afterEach(async () => {
  await cerrarAbiertas()
  await rm(raiz, { recursive: true, force: true, maxRetries: 5 })
  await rm(datos, { recursive: true, force: true, maxRetries: 5 })
})

test('un mensaje nuevo no vuelve a dibujar los de antes (T-417)', async () => {
  const campo = win.getByRole('textbox', { name: 'Mensaje para la IA' })
  const mandar = async (i: number) => {
    await campo.fill(`Mensaje ${i}.`)
    await campo.press('Enter')
    await expect(win.locator('.hilo .turno.usuario')).toHaveCount(i)
    await expect(win.locator('.hilo .turno.ia')).toHaveCount(i)
    await expect(win.locator('.barra-proyectos').getByText('Trabajando')).toHaveCount(0)
  }
  for (let i = 1; i <= 12; i++) await mandar(i)
  await dibujos()
  await mandar(13)
  const d = await dibujos()
  // Cada mensaje propio se dibuja una vez, y de la IA, solo el turno que está escribiendo.
  expect(d.MensajePropio).toBe(1)
  // Son unos diez pasos del turno nuevo; con los doce de antes en cada uno pasaban de cien.
  expect(d.TurnoIa).toBeLessThan(25)
})

test('un error al responder dice solo el motivo (T-418)', async () => {
  await app.evaluate(({ ipcMain }) => {
    for (const canal of ['pendientes:responder']) {
      ipcMain.removeHandler(canal)
      ipcMain.handle(canal, () => {
        throw new Error('el disco está lleno.')
      })
    }
  })
  const q = win.locator('.pregunta').first()
  await q.getByText('Verde').click()
  await q.getByRole('button', { name: 'Enviar' }).click()
  await expect(q.locator('.recuadro.error')).toContainText('el disco está lleno.')
  await expect(q.locator('.recuadro.error')).not.toContainText(/Error|remote/)
})

test('con Archivos tapado, git va al ritmo de la barra; a la vista, una consulta para todos (T-419)', async () => {
  await seccion('Archivos').click()
  await expect(win.locator('.seccion-vista[data-seccion="archivos"]')).toBeVisible()
  // Lo que cambia se ve en el árbol y en la barra.
  await writeFile(join(raiz, 'Alfa', 'leeme.txt'), 'hola de nuevo')
  await expect(win.locator('.marca.archivos-git-modificado').first()).toBeVisible({ timeout: 10_000 })
  await expect(seccion('Git')).toContainText('1')
  await seccion('Bandeja').click()
  await win.waitForTimeout(1500)
  await veces()
  await win.waitForTimeout(12_500)
  const tapado = (await veces())['git:proyecto'] ?? 0
  expect(tapado).toBeGreaterThanOrEqual(1)
  expect(tapado).toBeLessThanOrEqual(2)
  await seccion('Git').click()
  await expect(win.locator('.seccion-vista[data-seccion="git"]')).toContainText('leeme.txt')
  await win.waitForTimeout(500)
  await veces()
  await win.waitForTimeout(8500)
  // A los 4 y a los 8 segundos; la barra no suma la suya.
  expect((await veces())['git:proyecto']).toBe(2)
})

test('lo de otro proyecto no relee ni redibuja las preguntas; lo de este, una vez (T-420)', async () => {
  await seccion('Frentes').click()
  await win.waitForTimeout(2500)
  await seccion('Bandeja').click()
  await win.waitForTimeout(1000)
  await veces()
  await dibujos()
  await escribirEstado('Beta', 2)
  await expect(win.locator('.pregunta')).toHaveCount(3)
  await win.waitForTimeout(3500)
  expect((await veces())['pendientes:proyecto'] ?? 0).toBe(0)
  expect((await dibujos()).Pendiente ?? 0).toBe(0)
  // Con algo escrito, una pregunta nueva de este proyecto entra sola y no toca lo escrito ni redibuja las otras.
  const nota = win.locator('.pregunta[data-q="Q-1"] .nota-q')
  await nota.fill('lo que estaba escribiendo')
  await win.waitForTimeout(1500)
  await veces()
  await dibujos()
  await escribirEstado('Alfa', 4)
  await expect(win.locator('.seccion-vista[data-seccion="pendientes"] .pregunta')).toHaveCount(4)
  await win.waitForTimeout(3000)
  expect((await veces())['pendientes:proyecto']).toBe(1)
  await expect(nota).toHaveValue('lo que estaba escribiendo')
})
