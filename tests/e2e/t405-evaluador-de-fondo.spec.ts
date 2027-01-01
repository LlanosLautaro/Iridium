// T-405 (frente Paridad, R-249) con la app abierta: al reabrir una conversación guardada, los subagentes que trabajaron
// de fondo muestran lo que hicieron. La conversación es de muestra, con la forma de las de Claude Code, y la lee el
// lector de verdad (`IRIDIUM_FALSO_GUARDADAS`); la IA es la falsa.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'
import { guardarMuestra } from '../muestras/agentes-de-fondo'

test.afterEach(cerrarAbiertas)

test('al reabrir, el evaluador de fondo trae sus dos vueltas; el cortado y el vacío lo dicen (T-405)', async () => {
  const raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  const datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  const claude = await mkdtemp(join(tmpdir(), 'iridium-e2e-claude-'))
  const alfa = join(raiz, 'Alfa')
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  await mkdir(join(alfa, 'docs'), { recursive: true })
  await writeFile(
    join(alfa, '.proyecto.json'),
    JSON.stringify({
      version: 1,
      descripcion: 'Uno',
      estado: 'en-desarrollo',
      etiquetas: [],
      icono: null,
      archivado: false,
      reemplazadoPor: null,
    }),
  )
  await writeFile(join(alfa, 'docs', 'estado.md'), '# Estado\n\n## Preguntas abiertas\n(ninguna)\n')
  await guardarMuestra(claude, alfa)
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_FALSO_GUARDADAS: '1',
    CLAUDE_CONFIG_DIR: claude,
    IRIDIUM_VSCODE: 'falso',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  try {
    const win = await app.firstWindow()
    await win.setViewportSize({ width: 1440, height: 1100 })
    await win.locator('.tarjeta', { hasText: 'Alfa' }).click()

    const [ev, vacio] = [win.locator('.mensaje-evaluador').first(), win.locator('.mensaje-evaluador').nth(1)]
    await expect(ev.locator('.cuanto')).toHaveText('2 min · 41 mil tokens', { timeout: 20_000 })
    // En orden: lo que dijo, su comando y su respuesta de la primera vuelta; debajo, lo mismo de la segunda.
    await expect(ev.locator(':scope > :is(.nota-ia, .pasos-ev, .respuesta-ev, .estado-ev)')).toHaveText([
      'Abro la app y recorro los criterios.',
      'EjecutóCorrer las pruebas',
      'Andan 2 de 3: el botón <b> no aparece.',
      'Miro de nuevo el que falló.',
      'EjecutóCorrer la que falló',
      'Segunda vuelta: andan los 3.',
    ])
    await expect(ev.locator('.respuesta-ev')).toHaveCount(2)
    await ev.screenshot({ path: 'test-results/t405-evaluador.png' })

    await expect(vacio.locator('.estado-ev')).toHaveText('No quedó guardado lo que hizo')
    await vacio.screenshot({ path: 'test-results/t405-vacio.png' })

    // Los otros agentes van en el proceso, que está plegado.
    for (const cab of await win.locator('.proceso-cab').all())
      if ((await cab.getAttribute('aria-expanded')) === 'false') await cab.click()
    const lineas = win.locator('.agente-ia .estado-agente')
    await expect(lineas).toHaveText([
      'Terminó en 45 s · 2 pasos · 13 mil tokens',
      'No se sabe si terminó · 1 paso',
    ])
    await win.locator('.agente-ia button').first().click()
    await expect(win.locator('.agente-ia').first().locator('li')).toHaveText([
      'Leyódocs/estado.md',
      'Buscógalería',
    ])
    await win.screenshot({ path: 'test-results/t405-conversacion.png' })
  } finally {
    await cerrarAbiertas()
    for (const c of [raiz, datos, claude]) await rm(c, { recursive: true, force: true, maxRetries: 5 })
  }
})
