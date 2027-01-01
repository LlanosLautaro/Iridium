// T-457 con la app abierta y el motor falso: mientras tres IA escriben, la ventana no vuelve a pedir «Ahora», las copias
// ni los chats terminados con cada renglón; y lo que cambia de verdad se ve sin tocar nada.
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import type { ApiIridium } from '../../src/compartido/puente'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

let raiz: string
let datos: string
let alfa: string
let copias: { frente: string; carpeta: string }[]
const FRENTES = ['Armas', 'Mapa', 'Sonido']

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  alfa = join(raiz, 'Alfa')
  const archivos: Record<string, string> = {
    '.proyecto.json': JSON.stringify({
      version: 1,
      descripcion: 'Un proyecto',
      estado: 'en-desarrollo',
      etiquetas: [],
      icono: null,
      archivado: false,
      reemplazadoPor: null,
    }),
    'docs/README.md': '# Docs\n\n**Framework:** 2099-01-01\n',
    'docs/trabajo.md': '# Trabajo\n',
    'docs/estado.md': `# Estado del proyecto\n\n## Hito actual\n10 — Operación — en curso\n\n## Módulos\n| Frente | Tipo | Paso | Estado |\n|---|---|---|---|\n${FRENTES.map((n) => `| ${n} (\`modulos/${n.toLowerCase()}/estado.md\`) | sección | 7. Construcción | en curso |`).join('\n')}\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nSeguir.\n`,
    ...Object.fromEntries(
      FRENTES.map((n) => [
        `docs/modulos/${n.toLowerCase()}/estado.md`,
        `# Estado del módulo: ${n}\n\n**Toca:** \`src/${n}/\`\n\n## Ruta\n- [ ] Lo que sigue (chico)\n`,
      ]),
    ),
  }
  for (const [ruta, texto] of Object.entries(archivos)) {
    await mkdir(join(alfa, ruta, '..'), { recursive: true })
    await writeFile(join(alfa, ruta), texto)
  }
  const git = (...a: string[]) => execFileSync('git', a, { cwd: alfa, stdio: 'ignore' })
  git('init', '-q', '-b', 'dev')
  git('config', 'user.name', 'a')
  git('config', 'user.email', 'a@a')
  git('add', '-A')
  git('commit', '-qm', 'primero')
  copias = FRENTES.map((n) => {
    const frente = n.toLowerCase()
    const carpeta = join(datos, 'copias', 'alfa', frente)
    git('worktree', 'add', '-q', '-b', `paralelo/${frente}`, carpeta, 'HEAD')
    return { proyecto: alfa, frente, carpeta, rama: `paralelo/${frente}`, base: 'dev', desde: Date.now() }
  })
  await writeFile(join(datos, 'copias.json'), JSON.stringify({ version: 1, copias, terminadas: [] }))
  await writeFile(
    join(datos, 'config.json'),
    JSON.stringify({ version: 1, raiz, porEncargos: [{ ruta: alfa, avance: false }] }),
  )
})

test.afterEach(async () => {
  await cerrarAbiertas()
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

/** La app en Frentes de Alfa, con cada pedido de la ventana contado en el proceso principal. */
async function abrir(pasoMs: number): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_FALSO_PASO_MS: String(pasoMs),
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  // Con T457_APP, otra versión ya armada: así se vio que esta prueba falla sin el arreglo.
  const app = await electron.launch({ args: [process.env.T457_APP ?? '.'], env })
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click({ timeout: 30_000 })
  await expect(pestana(win, 'Armas')).toBeVisible({ timeout: 30_000 })
  await win.getByRole('button', { name: 'Frentes', exact: true }).first().click()
  await expect(win.locator('.tarjeta-frente').first()).toBeVisible()
  await app.evaluate(({ ipcMain }) => {
    const pedidos: Record<string, number> = {}
    ;(globalThis as unknown as { __t457: object }).__t457 = pedidos
    const atienden = (ipcMain as unknown as { _invokeHandlers: Map<string, (...a: unknown[]) => unknown> })
      ._invokeHandlers
    for (const [canal, f] of atienden)
      atienden.set(canal, (...a) => {
        pedidos[canal] = (pedidos[canal] ?? 0) + 1
        return f(...a)
      })
  })
  return { app, win }
}
const pestana = (win: Page, n: string) =>
  win.getByRole('tablist', { name: 'Con quién hablas' }).getByRole('tab', { name: new RegExp(`^${n}, `) })
const pedidos = (app: ElectronApplication) =>
  app.evaluate(() => ({ ...(globalThis as unknown as { __t457: Record<string, number> }).__t457 }))
const escribir = (win: Page, carpeta: string) =>
  win.evaluate(
    (c) =>
      void (window as unknown as { iridium: ApiIridium }).iridium
        .seguir(c, { texto: 'subagente, evaluador, en vivo y hook' })
        .catch(() => {}),
    carpeta,
  )

test('con tres IA escribiendo, la ventana no pide de nuevo lo mismo con cada renglón', async () => {
  const { app, win } = await abrir(300)
  await win.evaluate(() => {
    const w = window as unknown as { iridium: ApiIridium; renglones: number }
    w.renglones = 0
    w.iridium.alCambiarConversacion(() => w.renglones++)
  })
  for (const c of copias) await escribir(win, c.carpeta)
  for (const n of FRENTES) await expect(pestana(win, n)).toHaveAttribute('aria-label', /trabaja/i)
  const renglones = () => win.evaluate(() => (window as unknown as { renglones: number }).renglones)
  const [antes, desde] = [await pedidos(app), await renglones()]
  await expect.poll(renglones, { timeout: 30_000 }).toBeGreaterThan(desde + 40)
  const despues = await pedidos(app)
  const sumo = (canal: string) => (despues[canal] ?? 0) - (antes[canal] ?? 0)
  // En ese rato puede pasar una vez el reloj de «Ahora» o terminar alguna: unos pocos, nunca uno por renglón.
  for (const canal of ['encargos:ahora', 'paralelo:copias', 'paralelo:terminados', 'proyecto:mapa'])
    expect(sumo(canal), canal).toBeLessThanOrEqual(8)
})

test('lo que cambia de verdad se ve sin tocar nada', async () => {
  const { app, win } = await abrir(150)
  // Una IA que empieza y termina: lo dice su pestaña, y la copia se vuelve a pedir.
  const antes = (await pedidos(app))['paralelo:copias'] ?? 0
  await escribir(win, copias[0]?.carpeta as string)
  await expect(pestana(win, 'Armas')).toHaveAttribute('aria-label', /trabaja/i)
  await expect(pestana(win, 'Armas')).not.toHaveAttribute('aria-label', /trabaja/i, { timeout: 30_000 })
  await expect.poll(async () => (await pedidos(app))['paralelo:copias'] ?? 0).toBeGreaterThan(antes)

  // Un documento que le cambia el nombre a un frente, sin ninguna IA escribiendo.
  const estado = join(alfa, 'docs', 'estado.md')
  await writeFile(estado, (await readFile(estado, 'utf8')).replace('| Sonido (', '| Música ('))
  await expect(pestana(win, 'Música')).toBeVisible({ timeout: 10_000 })

  // Un encargo nuevo, y después solo su título: los números de Inicio no cambian, lo que muestra «Ahora» sí.
  const encargo = async (args: object) => {
    const c = await app.evaluate(
      (_e, r) =>
        (globalThis as { conexionIridium?: (r: string) => unknown }).conexionIridium?.(r) as {
          url: string
          llave: string
        },
      alfa,
    )
    const r = await fetch(c.url, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        accept: 'application/json, text/event-stream',
        authorization: `Bearer ${c.llave}`,
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'tools/call',
        params: { name: 'encargo', arguments: args },
      }),
    })
    return JSON.stringify(await r.json())
  }
  await win.locator('.tarjeta-frente', { hasText: 'Ahora' }).click()
  const dicho = await encargo({
    frente: 'mapa',
    titulo: 'Las calles',
    lograr: 'Que ande',
    comprobar: 'Abrirlo',
    cambia: ['src/mapa'],
    tamano: 'chico',
    como: 'mano',
  })
  await expect(win.getByText('Las calles').first()).toBeVisible({ timeout: 10_000 })
  await encargo({ accion: 'cambiar', id: /E-\d+/.exec(dicho)?.[0], titulo: 'Las plazas' })
  await expect(win.getByText('Las plazas').first()).toBeVisible({ timeout: 10_000 })
  await expect(win.getByText('Las calles')).toHaveCount(0)
})
