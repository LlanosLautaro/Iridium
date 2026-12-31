import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'
import {
  dijo,
  escribio,
  guardarMuestra,
  RESUMIDA,
  resultado,
  resume,
  texto,
  usa,
} from '../muestras/agentes-de-fondo'

let raiz: string
let datos: string

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  await mkdir(join(raiz, 'Alfa', 'docs'), { recursive: true })
  await writeFile(
    join(raiz, 'Alfa', '.proyecto.json'),
    JSON.stringify({
      version: 1,
      descripcion: 'Un proyecto',
      estado: 'en-desarrollo',
      etiquetas: [],
      icono: null,
    }),
  )
  await writeFile(
    join(raiz, 'Alfa', 'docs', 'estado.md'),
    '# Estado\n\n## Hito actual\n7 — Construcción\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nHacer la grilla.\n',
  )
})
test.afterEach(async () => {
  await cerrarAbiertas()
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

test('Resumir la conversación desde el detalle del contexto, sin perder lo escrito (T-309)', async () => {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_FALSO_PASO_MS: '700',
    IRIDIUM_REVISION: 'no',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  try {
    const win = await app.firstWindow()
    await win.setViewportSize({ width: 1440, height: 900 })
    await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
    const ctx = win.locator('.compositor .medidor-ctx')
    const campo = win.getByRole('textbox', { name: 'Mensaje para la IA' })
    const boton = win.getByRole('menuitem', { name: 'Resumir la conversación' })
    await campo.fill('Hola')
    await campo.press('Enter')
    // Con la IA trabajando no se puede.
    await expect(ctx).toContainText('35k/200k')
    await ctx.click()
    await expect(boton).toBeDisabled()
    await expect(ctx).toContainText('50k/200k', { timeout: 30_000 })
    await expect(boton).toBeEnabled()
    await win.screenshot({ path: 'test-results/t309-detalle.png' })
    await win.keyboard.press('Escape')
    await campo.fill('Un borrador')
    await ctx.click()
    await boton.click()
    await expect(win.locator('.hilo .ahora')).toContainText('Resumiendo la conversación')
    await win.screenshot({ path: 'test-results/t309-resumiendo.png' })
    await expect(win.locator('.linea-aviso.resumida')).toContainText('Conversación resumida')
    await expect(ctx).toContainText('25k/200k')
    await expect(campo).toHaveValue('Un borrador')
    await win.screenshot({ path: 'test-results/t309-resumida.png' })
  } finally {
    await app.close()
  }
})

test('Al reabrir una resumida dos veces se ve todo lo de antes, con su evaluador de fondo (T-406)', async () => {
  const claude = await mkdtemp(join(tmpdir(), 'iridium-e2e-claude-'))
  await guardarMuestra(claude, join(raiz, 'Alfa'), RESUMIDA)
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_FALSO_GUARDADAS: '1',
    CLAUDE_CONFIG_DIR: claude,
    IRIDIUM_REVISION: 'no',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  try {
    const win = await app.firstWindow()
    await win.setViewportSize({ width: 1440, height: 1900 })
    await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
    const hilo = win.locator('.hilo')
    await expect(hilo.locator('.linea-aviso.resumida')).toHaveCount(2, { timeout: 20_000 })
    const ev = hilo.locator('.mensaje-evaluador').first()
    await expect(ev.locator('.cuanto')).toHaveText('2 min · 41 mil tokens')
    await expect(ev.locator('.respuesta-ev')).toHaveText([
      'Andan 2 de 3: el botón <b> no aparece.',
      'Segunda vuelta: andan los 3.',
    ])
    // En orden y una sola vez: lo conservado va antes de la línea de su resumen.
    const todo = await hilo.innerText()
    const partes = [
      'Comprobá la galería',
      'Segunda vuelta: andan los 3.',
      'Listo: dejé el estado al día.',
      'Conversación resumida',
      'Ahora el menú',
      'El menú quedó listo.',
      'Conversación resumida',
      '¿Qué falta?',
      'No falta nada.',
    ]
    let desde = 0
    for (const p of partes) {
      const donde = todo.indexOf(p, desde)
      expect(donde, p).toBeGreaterThanOrEqual(desde)
      desde = donde + p.length
    }
    for (const p of partes.filter((x) => x !== 'Conversación resumida'))
      expect(todo.split(p), p).toHaveLength(2)
    await win.screenshot({ path: 'test-results/t406-reabierta.png' })
  } finally {
    await app.close()
    await rm(claude, { recursive: true, force: true, maxRetries: 5 })
  }
})

test('Resumida con la IA a mitad de un pedido, la línea queda donde pasó (T-406)', async () => {
  const lee = (s: number, id: string, doc: string) => [
    dijo(s, [texto(`Leo el ${doc}.`)]),
    dijo(s + 1, [usa(id, 'Read', { file_path: `docs/${doc}.md` })]),
    resultado(s + 2, id),
  ]
  const uno = [escribio(0, 'Revisá los tres'), ...lee(1, 'l1', 'uno')]
  const dos = [...uno, ...resume(10, uno, 1), ...lee(20, 'l2', 'dos')]
  const tres = [...dos, ...resume(30, dos, 1), ...lee(40, 'l3', 'tres'), dijo(50, [texto('Listo.')], true)]
  const claude = await mkdtemp(join(tmpdir(), 'iridium-e2e-claude-'))
  await guardarMuestra(claude, join(raiz, 'Alfa'), tres)
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_FALSO_GUARDADAS: '1',
    CLAUDE_CONFIG_DIR: claude,
    IRIDIUM_REVISION: 'no',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  try {
    const win = await app.firstWindow()
    await win.setViewportSize({ width: 1440, height: 1900 })
    await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
    const hilo = win.locator('.hilo')
    await expect(hilo.locator('.proceso-cab')).toHaveCount(3, { timeout: 20_000 })
    for (const cab of await hilo.locator('.proceso-cab').all()) await cab.click()
    await expect(hilo.locator('.nota-ia, .linea-aviso.resumida, .respuesta-ia')).toHaveText([
      'Leo el uno.',
      /^Conversación resumida/,
      'Leo el dos.',
      /^Conversación resumida/,
      'Leo el tres.',
      'Listo.',
    ])
    await win.screenshot({ path: 'test-results/t406-a-mitad.png' })
  } finally {
    await app.close()
    await rm(claude, { recursive: true, force: true, maxRetries: 5 })
  }
})
