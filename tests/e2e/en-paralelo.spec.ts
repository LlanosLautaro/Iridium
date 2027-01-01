// PA-I1 con la app abierta y el motor falso (frente En paralelo, D-226, D-229): los dos ajustes nuevos en Ajustes ›
// Capacidades › Avance solo (PA-1), y dos proyectos que avanzan a la vez mientras otro está abierto en pantalla, que no
// se toca (PA-2). IRIDIUM_AVANCE_SIN_USAR mira cada segundo; IRIDIUM_FALSO_PASO_MS alarga las sesiones para que se
// crucen.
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

const galeria = (nombre: string) => `# Estado del módulo: Galería

**Última actualización:** 2026-11-20

## Ruta
- [ ] Ver las fotos de ${nombre} en una grilla (chico, sola)
`

const avance = {
  prendido: true,
  horario: null,
  minutosSinUsar: 10,
  libre: 0,
  semana: 100,
  tamanos: ['chico', 'mediano', 'grande'],
}

async function abrir(extra: Record<string, string> = {}): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_FALSO_PERIODO: 'cerrado',
    ...extra,
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  abiertas.push(app)
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return { app, win }
}

const leerJson = async (archivo: string) => JSON.parse(await readFile(join(datos, archivo), 'utf8'))
const config = async () => leerJson('config.json')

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
      'docs/modulos/galeria/estado.md': galeria(nombre),
    }
    for (const [ruta, texto] of Object.entries(archivos)) {
      await mkdir(join(raiz, nombre, ruta, '..'), { recursive: true })
      await writeFile(join(raiz, nombre, ruta), texto)
    }
  }
})

test.afterEach(async () => {
  await cerrarAbiertas()
  await Promise.all(abiertas.map((a) => a.close().catch(() => {})))
  abiertas = []
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

test('Ajustes: A la vez y Solo cuando no uso Iridium, con los minutos sin usar colgando del interruptor (PA-1)', async () => {
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz, avanceSolo: avance }))
  const { app, win } = await abrir()
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible()
  await win.keyboard.press('Control+,')
  const dialogo = win.getByRole('dialog')
  await dialogo.getByRole('button', { name: 'Capacidades', exact: true }).click()
  const aLaVez = dialogo.getByLabel('Pasos a la vez')
  const solo = dialogo.getByRole('switch', { name: 'Solo cuando no uso Iridium' })
  const minutos = dialogo.getByLabel('Minutos sin usar Iridium')
  // Un config.json de antes: 2 a la vez y también mientras se usa Iridium.
  await expect(aLaVez).toHaveValue('2')
  await expect(solo).not.toBeChecked()
  await expect(minutos).toBeDisabled()
  await expect(dialogo).toContainText('Hasta 2 a la vez, cada uno en un proyecto distinto')
  await expect(dialogo).toContainText('No toca el proyecto que estás usando')

  // Fuera de 1 a 4 vuelve al anterior; dentro, se guarda.
  await aLaVez.fill('7')
  await aLaVez.press('Enter')
  await expect(aLaVez).toHaveValue('2')
  await aLaVez.fill('3')
  await aLaVez.press('Enter')
  await expect(dialogo).toContainText('Hasta 3 a la vez')
  await solo.check()
  await expect(minutos).toBeEnabled()
  // Frentes en paralelo (D-274 › 7): prendido de entrada; apagado, la nota de «A la vez» vuelve a la de antes.
  const frentes = dialogo.getByRole('switch', { name: 'Frentes en paralelo' })
  await expect(frentes).toBeChecked()
  await expect(dialogo).toContainText('IA a la vez, contando las copias')
  await expect(dialogo).toContainText('o en otro frente del mismo, en una copia que se borra sola')
  await frentes.uncheck()
  await expect(dialogo).toContainText('pasos a la vez, cada uno en un proyecto distinto')
  await expect
    .poll(async () => (await config()).avanceSolo)
    .toEqual({
      ...avance,
      aLaVez: 3,
      soloSinUsar: true,
      frentesEnParalelo: false,
      nuevosApagados: false,
      modelo: null,
      enjambre: 4,
    })
  await frentes.check()
  await aLaVez.scrollIntoViewIfNeeded()
  await win.screenshot({ path: 'test-results/pa1-ajustes.png' })
  await app.close()
})

test('con Alfa abierta en pantalla, Beta y Gamma avanzan a la vez y Alfa no se toca (PA-2)', async () => {
  await writeFile(
    join(datos, 'config.json'),
    JSON.stringify({
      version: 1,
      raiz,
      avanceSolo: avance,
      pestanas: [join(raiz, 'Alfa')],
      abierto: join(raiz, 'Alfa'),
    }),
  )
  // Cada paso del motor falso tarda 1,5 s: las dos sesiones se cruzan.
  const { app, win } = await abrir({ IRIDIUM_AVANCE_SIN_USAR: '1', IRIDIUM_FALSO_PASO_MS: '1500' })
  const pestanas = win.getByRole('tablist', { name: 'Proyectos abiertos' })
  await expect(pestanas.getByText('Alfa')).toBeVisible()
  // El usuario sigue usando Iridium mientras tanto: con «Solo cuando no uso Iridium» apagado no frena.
  const tocar = setInterval(() => void win.mouse.move(200 + Math.random() * 50, 300).catch(() => {}), 500)
  try {
    await expect(pestanas.getByText('Beta')).toBeVisible({ timeout: 20_000 })
    await expect(pestanas.getByText('Gamma')).toBeVisible({ timeout: 20_000 })
    // Las dos trabajan al mismo tiempo.
    await expect(pestanas.getByText('Trabajando')).toHaveCount(2, { timeout: 10_000 })
    await win.screenshot({ path: 'test-results/pa1-dos-a-la-vez.png' })
    const momentos = (await leerJson('arranques.json')).momentos as {
      momento: string
      proyecto: { nombre: string }
    }[]
    expect(momentos.map((m) => [m.momento, m.proyecto.nombre]).sort()).toEqual([
      ['avance', 'Beta'],
      ['avance', 'Gamma'],
    ])
    // Alfa, la que se usa, nunca: ni con las otras dos terminadas.
    await expect(pestanas.getByText('Trabajando')).toHaveCount(0, { timeout: 30_000 })
    await win.waitForTimeout(4000)
    expect(
      ((await leerJson('arranques.json')).momentos as { proyecto: { nombre: string } }[]).map(
        (m) => m.proyecto.nombre,
      ),
    ).not.toContain('Alfa')
    // En las conversaciones anteriores de Beta, la del avance dice «Empezada sola» con el robot (Q-354).
    await pestanas.getByText('Beta').click()
    await win.getByRole('button', { name: 'Conversaciones anteriores' }).click()
    const fila = win.getByRole('menuitem').filter({ hasText: 'Empezada sola' })
    await expect(fila).toHaveCount(1)
    await expect(fila.locator('.detalle .ic')).toHaveCount(1)
    await win.screenshot({ path: 'test-results/pa-empezada-sola.png' })
  } finally {
    clearInterval(tocar)
  }
  await app.close()
})

test('Inicio dice qué avanza solo, Frenar el avance lo detiene y, con el usuario delante, no hay aviso al volver (PA-3, PA-4)', async () => {
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz, avanceSolo: avance }))
  const { app, win } = await abrir({ IRIDIUM_AVANCE_SIN_USAR: '1', IRIDIUM_FALSO_PASO_MS: '3000' })
  const tocar = setInterval(() => void win.mouse.move(200 + Math.random() * 50, 300).catch(() => {}), 500)
  try {
    const grilla = win.getByRole('region', { name: 'Proyectos' })
    const avanzando = grilla.locator('.tarjeta .avanzando')
    await expect(avanzando).toHaveCount(2, { timeout: 20_000 })
    // La tarjeta dice el paso en vez de «Trabajando»; la cabecera, cuántos.
    await expect(avanzando.first()).toContainText(
      /Avanzando sola · Ver las fotos de (Alfa|Beta|Gamma) en una grilla/,
    )
    await expect(grilla.locator('.tarjeta .senales-t', { hasText: 'Trabajando' })).toHaveCount(0)
    await expect(grilla.locator('.avanzando-cab')).toHaveText(/2 avanzando solas/)
    await win.screenshot({ path: 'test-results/pa2-inicio.png' })

    // Frenar el avance desde el menú de la tarjeta.
    const tarjeta = grilla.locator('.tarjeta', { has: win.locator('.avanzando') }).first()
    const nombre = (await tarjeta.locator('.nombre').innerText()).trim()
    await tarjeta.click({ button: 'right' })
    await win.getByRole('menuitem', { name: 'Frenar el avance' }).click()
    await expect(grilla.locator('.tarjeta', { hasText: nombre }).locator('.avanzando')).toHaveCount(0)

    // Todo pasó con el usuario delante: el aviso «Mientras no estabas» no aparece.
    await expect(grilla.locator('.tarjeta .avanzando')).toHaveCount(0, { timeout: 40_000 })
    await win.waitForTimeout(2000)
    await expect(win.getByRole('status', { name: 'Lo que hizo Iridium mientras no estabas' })).toHaveCount(0)
    const momentos = (await leerJson('arranques.json')).momentos as {
      termino?: number
      sinUsarAlTerminar?: number
    }[]
    expect(momentos.length).toBeGreaterThanOrEqual(2)
    for (const m of momentos.slice(0, 2)) expect(typeof m.termino).toBe('number')
  } finally {
    clearInterval(tocar)
  }
  await app.close()
})

test('con el teclado y el lector de pantalla: la tarjeta dice el paso y Frenar el avance se alcanza sin mouse (paso 8)', async () => {
  test.setTimeout(120_000)
  await writeFile(
    join(datos, 'config.json'),
    JSON.stringify({
      version: 1,
      raiz,
      avanceSolo: { ...avance, aLaVez: 1 },
      // Sin nada que vaya solo, Gamma tendría su revisión de frentes quietos (D-398) y se tomaría primero.
      avanceApagado: { proyectos: [join(raiz, 'Gamma')], frentes: [] },
    }),
  )
  // Solo dos proyectos con un paso «sola»: el que se frena y el que toma su lugar (Gamma, sin «sola», no entra).
  await writeFile(
    join(raiz, 'Gamma', 'docs/modulos/galeria/estado.md'),
    galeria('Gamma').replace(', sola)', ')'),
  )
  const { app, win } = await abrir({ IRIDIUM_AVANCE_SIN_USAR: '1', IRIDIUM_FALSO_PASO_MS: '4000' })
  const grilla = win.getByRole('region', { name: 'Proyectos' })
  const tarjeta = grilla.locator('.tarjeta', { has: win.locator('.avanzando') })
  await expect(tarjeta).toHaveCount(1, { timeout: 20_000 })
  const nombre = (await tarjeta.locator('.nombre').innerText()).trim()
  // El lector lee el paso entero en el nombre de la tarjeta, no «Trabajando».
  await expect(tarjeta).toHaveAccessibleName(
    new RegExp(`^${nombre} · .*avanzando sola: Ver las fotos de ${nombre} en una grilla`),
  )
  await expect(grilla.locator('.avanzando-cab')).toHaveAttribute(
    'title',
    'Pasos del avance solo trabajando ahora',
  )
  // Con el teclado: el foco en la tarjeta, el menú con Mayús+F10 y las flechas hasta Frenar el avance.
  await tarjeta.focus()
  await win.keyboard.press('Shift+F10')
  const menu = win.getByRole('menu', { name: `Acciones de ${nombre}` })
  const frenar = menu.getByRole('menuitem', { name: 'Frenar el avance' })
  await expect(frenar).toBeVisible()
  for (let i = 0; i < 10; i++) {
    if (await frenar.evaluate((e) => e === document.activeElement)) break
    await win.keyboard.press('ArrowDown')
  }
  await expect(frenar).toBeFocused()
  await win.screenshot({ path: 'test-results/pa-calidad-frenar.png' })
  await win.keyboard.press('Enter')
  await expect(menu).toHaveCount(0)
  await expect(grilla.locator('.tarjeta', { hasText: nombre }).locator('.avanzando')).toHaveCount(0, {
    timeout: 10_000,
  })
  // Frenado, ese paso no se vuelve a tomar enseguida: el lugar lo usa otro proyecto.
  const momentos = async () =>
    ((await leerJson('arranques.json')).momentos as { proyecto: { nombre: string } }[]).map(
      (m) => m.proyecto.nombre,
    )
  await expect.poll(momentos, { timeout: 20_000 }).toHaveLength(2)
  const [primero, segundo] = await momentos()
  expect(primero).toBe(nombre)
  expect(segundo).not.toBe(nombre)
  // Con una IA trabajando, cerrar Iridium pregunta: se espera a que termine.
  await expect(grilla.locator('.tarjeta .avanzando')).toHaveCount(0, { timeout: 60_000 })
  await app.close()
})
