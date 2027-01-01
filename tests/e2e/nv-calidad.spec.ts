// La calidad del frente Novedades (paso 8) con la app abierta: una semana cargada (300 pasos del avance solo, textos
// con HTML y sin espacios, un armado que falló con un motivo largo), el teclado, lo que oye un lector de pantalla y el
// contraste, en la sección Novedades de un proyecto y en Ajustes › Acerca de.
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, type Locator, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

let raiz: string
let datos: string

const MEDIA_HORA = 30 * 60_000

async function abrir(extra: Record<string, string> = {}) {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    ...extra,
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible()
  return { app, win }
}

/** Los textos de `raiz` con menos contraste que WCAG AA (4,5:1) contra su fondo real, con cualquier color de CSS. */
const textosBajos = (raizDeLaVista: Locator) =>
  raizDeLaVista.evaluate((el) => {
    const lienzo = document.createElement('canvas')
    lienzo.width = lienzo.height = 1
    const ctx = lienzo.getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D
    const rgba = (c: string): number[] => {
      ctx.clearRect(0, 0, 1, 1)
      ctx.fillStyle = '#000'
      ctx.fillStyle = c
      ctx.fillRect(0, 0, 1, 1)
      const d = ctx.getImageData(0, 0, 1, 1).data
      return [d[0] ?? 0, d[1] ?? 0, d[2] ?? 0, (d[3] ?? 0) / 255]
    }
    const sobre = (a: number[], b: number[]) =>
      [0, 1, 2].map((i) => (a[i] ?? 0) * (a[3] ?? 1) + (b[i] ?? 0) * (1 - (a[3] ?? 1)))
    const lum = (c: number[]) => {
      const f = (v = 0) => {
        const s = v / 255
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
      }
      return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2])
    }
    const fondo = (desde: Element) => {
      const capas: number[][] = []
      for (let e: Element | null = desde; e; e = e.parentElement) {
        const c = rgba(getComputedStyle(e).backgroundColor)
        if ((c[3] ?? 0) > 0) capas.push(c)
        if ((c[3] ?? 0) >= 1) break
      }
      let base = [0, 0, 0]
      for (const c of capas.reverse()) base = sobre(c, base)
      return base
    }
    const bajos: string[] = []
    let medidos = 0
    const caminante = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
    for (let n = caminante.nextNode(); n; n = caminante.nextNode()) {
      const t = n.textContent?.trim()
      const padre = n.parentElement
      if (!t || !padre || padre.closest('svg, .solo-lector')) continue
      const base = fondo(padre)
      const [a, b] = [lum(sobre(rgba(getComputedStyle(padre).color), base)), lum(base)]
      const r = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
      medidos++
      if (r < 4.5) bajos.push(`${t.slice(0, 40)}: ${r.toFixed(2)}`)
    }
    return { medidos, bajos: [...new Set(bajos)] }
  })

/** Si lo que tiene el foco lo muestra (un borde, un contorno o una sombra). */
const focoVisible = (win: Page) =>
  win.evaluate(() => {
    const e = document.activeElement
    if (!e) return false
    const cs = getComputedStyle(e)
    return (cs.outlineStyle !== 'none' && Number.parseFloat(cs.outlineWidth) > 0) || cs.boxShadow !== 'none'
  })

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  await mkdir(join(raiz, 'Alfa', 'docs'), { recursive: true })
  await writeFile(
    join(raiz, 'Alfa', 'docs', 'estado.md'),
    '# Estado\n\n## Preguntas abiertas\n- **Q-1 — ¿Va?**\n  Tipo: decisión\n  Opciones: A) Sí · B) No\n- **Q-2 — ¿Y esto?**\n  Tipo: decisión\n  Opciones: A) Sí · B) No\n\n## Próximo paso\nSeguir.\n',
  )
})

test.afterEach(async () => {
  await cerrarAbiertas()
  for (const c of [raiz, datos])
    await rm(c, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

test('una semana cargada: 300 pasos, textos raros, el teclado, el lector de pantalla y el contraste', async () => {
  const alfa = join(raiz, 'Alfa')
  const ahora = Date.now()
  const HTML = '<img src=x onerror="window.__nv=1"><b>negrita</b> & «comillas»'
  const SIN_ESPACIOS = 'x'.repeat(400)
  const texto = (i: number) =>
    i === 2
      ? HTML
      : i === 3
        ? SIN_ESPACIOS
        : i === 0
          ? 'Cómo se publica una app'
          : `El paso ${i} de la semana`
  const momentos = Array.from({ length: 300 }, (_, i) => ({
    cuando: ahora - (i + 1) * MEDIA_HORA,
    momento: 'avance',
    resultado: 'arranco',
    proyecto: { ruta: alfa, nombre: 'Alfa', preguntas: [] },
    paso: { frente: 'Tienda', carpeta: 'docs/modulos/tienda', texto: texto(i), tamano: 'mediano', linea: 10 },
    sinUsarIridium: 3600,
    ausente: true,
  }))
  await writeFile(
    join(datos, 'arranques.json'),
    JSON.stringify({
      version: 1,
      vistoHasta: null,
      programado: null,
      momentos,
      armados: [
        {
          cuando: ahora - 10 * 60_000,
          ruta: alfa,
          nombre: 'Alfa',
          resultado: 'falla',
          motivo: `No se pudo armar: ${'el archivo C:\\Proyectos\\Alfa\\src\\una-carpeta\\otro.ts no compila; '.repeat(12)}`,
        },
      ],
    }),
  )
  // Los dos pasos más nuevos dejaron una pregunta cada uno.
  const conversacion = (i: number, pregunta: string) => ({
    ruta: alfa,
    empezadaEn: 'iridium',
    ultimoUso: (momentos[i]?.cuando ?? 0) + 60_000,
    detenida: false,
    ultimoEstado: 'terminada',
    preguntas: [pregunta],
    arranque: momentos[i]?.cuando,
    motivo: 'avance',
  })
  await writeFile(
    join(datos, 'sesiones.json'),
    JSON.stringify({
      version: 1,
      conversaciones: { c0: conversacion(0, 'Q-1'), c1: conversacion(1, 'Q-2') },
    }),
  )

  const { app, win } = await abrir()
  // El cartel «Mientras no estabas», con los mismos textos, tampoco se corre de costado: Abrir queda a la vista.
  const cartel = win.getByRole('status', { name: 'Lo que hizo Iridium mientras no estabas' })
  await expect(cartel).toBeVisible()
  expect(
    await cartel.locator('.renglones-arranque').evaluate((l) => {
      const tope = l.getBoundingClientRect().right
      const botones = [...l.querySelectorAll('button')]
      return {
        deCostado: l.scrollWidth - l.clientWidth,
        tapados: botones.filter((b) => b.getBoundingClientRect().right > tope + 1).length,
      }
    }),
  ).toEqual({ deCostado: 0, tapados: 0 })
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  const boton = win.locator('.actividad').getByRole('button', { name: /^Novedades/ })
  await expect(boton).toHaveAttribute('aria-label', /^Novedades, \d+ sin ver$/)
  const antes = Date.now()
  await boton.click()
  const seccion = win.locator('.seccion-vista[data-seccion="novedades"]')
  const filas = seccion.locator('.novedad')
  await expect(filas).toHaveCount(301)
  const tardo = Date.now() - antes
  console.log(`Novedades con 301 renglones: ${tardo} ms`)
  expect(tardo).toBeLessThan(5000)

  // El HTML de un texto se ve como texto: ni la imagen ni su código.
  await expect(seccion.getByText(HTML)).toBeVisible()
  await expect(seccion.locator('.novedad img, .novedad b')).toHaveCount(0)
  expect(await win.evaluate(() => (window as unknown as { __nv?: number }).__nv)).toBeUndefined()

  // Nada se sale de costado, ni con un texto sin espacios ni con el motivo largo de la falla; tampoco en 1024 px.
  const desborde = () =>
    seccion.locator('.novedades-proyecto').evaluate((l) => {
      const tope = l.getBoundingClientRect().right
      const afuera = [...l.querySelectorAll('.novedad')].filter(
        (f) => f.getBoundingClientRect().right > tope + 1,
      )
      return { deCostado: l.scrollWidth - l.clientWidth, afuera: afuera.length }
    })
  expect(await desborde()).toEqual({ deCostado: 0, afuera: 0 })
  await expect(filas.first()).toContainText('La app no se pudo actualizar')
  await expect(filas.first().locator('.motivo')).toContainText('no compila')
  await win.screenshot({ path: 'test-results/nvc-semana-cargada.png' })
  await win.setViewportSize({ width: 1024, height: 700 })
  expect(await desborde()).toEqual({ deCostado: 0, afuera: 0 })
  await win.screenshot({ path: 'test-results/nvc-angosta.png' })
  await win.setViewportSize({ width: 1440, height: 900 })

  // El lector de pantalla: lo sin ver se dice con palabras, quién lo hizo tiene nombre y cada botón dice de qué paso es.
  await expect(seccion.locator('.novedad.sin-ver').first()).toContainText('Sin ver,')
  await expect(seccion.locator('.novedad:not(.sin-ver) .solo-lector')).toHaveCount(0)
  await expect(filas.first().getByRole('img', { name: 'Iridium solo' })).toBeVisible()
  await expect(filas.nth(1).getByRole('img', { name: 'La IA sola' })).toBeVisible()
  const aLaBandeja = seccion.getByRole('button', { name: /^Ver en la Bandeja/ })
  await expect(aLaBandeja).toHaveCount(2)
  const nombres = await aLaBandeja.evaluateAll((bs) => bs.map((b) => b.getAttribute('aria-label')))
  expect(new Set(nombres).size).toBe(2)
  await expect(seccion.locator('.dia-novedades').first()).toHaveAttribute('aria-label', 'Hoy')

  // El contraste de cada texto de la sección (WCAG AA).
  const contraste = await textosBajos(seccion)
  expect(contraste.medidos).toBeGreaterThan(600)
  expect(contraste.bajos).toEqual([])

  // El teclado: desde el título, Tab llega al primer «Ver en la Bandeja», el foco se ve y Enter lleva a la Bandeja.
  await seccion.locator('.cabecera h1').focus()
  let llego = false
  for (let i = 0; i < 12 && !llego; i++) {
    await win.keyboard.press('Tab')
    llego = await win.evaluate(() => !!document.activeElement?.closest('.novedades-proyecto .accion'))
  }
  expect(llego).toBe(true)
  expect(await focoVisible(win)).toBe(true)
  await win.keyboard.press('Enter')
  await expect(win.locator('.seccion-vista[data-seccion="pendientes"]')).toBeVisible()
  await app.close()
})

test('Acerca de con el teclado y el lector de pantalla; cerrar Ajustes deja todo visto', async () => {
  const commits = execFileSync('git', ['log', '-5', '--format=%h%x1f%ct%x1e', '--', '.', ':(exclude)docs'], {
    encoding: 'utf8',
  })
    .split('\x1e')
    .map((r) => r.trim().split('\x1f'))
    .filter((c) => c.length === 2)
  const [visto = '', fecha = '0'] = commits[3] ?? []
  await writeFile(
    join(datos, 'novedades.json'),
    JSON.stringify({ version: 1, commit: visto, fecha: Number(fecha) * 1000 }),
  )
  const { app, win } = await abrir({ IRIDIUM_NOVEDADES: 'si' })
  const ajustes = win.locator('.actividad .boton-ajustes')
  await expect(ajustes).toHaveAttribute('aria-label', 'Ajustes, novedades de Iridium sin ver')
  // Con el teclado: Enter sobre el ⚙ abre Ajustes en Acerca de.
  await ajustes.focus()
  await win.keyboard.press('Enter')
  const ventana = win.getByRole('dialog', { name: 'Acerca de' })
  const novedades = ventana.getByRole('region', { name: 'Novedades de Iridium' })
  await expect(novedades.locator('.cambio.sin-ver')).toHaveCount(3)
  // Lo sin ver se dice con palabras, no solo con el color y el punto.
  await expect(novedades.locator('.cambio.sin-ver').first()).toContainText('Sin ver:')
  await expect(novedades.locator('.cambio:not(.sin-ver) .solo-lector')).toHaveCount(0)

  // La fila de la versión es un botón que dice si está abierta; Enter la pliega y la despliega, con el foco a la vista.
  const fila = novedades.locator('.cab-version').first()
  await fila.focus()
  await win.keyboard.press('Tab')
  await win.keyboard.press('Shift+Tab')
  await expect(fila).toBeFocused()
  expect(await focoVisible(win)).toBe(true)
  await win.keyboard.press('Enter')
  await expect(fila).toHaveAttribute('aria-expanded', 'false')
  await win.keyboard.press('Enter')
  await expect(fila).toHaveAttribute('aria-expanded', 'true')

  // Las versiones anteriores, si las hay, se traen con el teclado y llegan plegadas.
  const mas = novedades.getByRole('button', { name: 'Versiones anteriores' })
  if ((await mas.count()) > 0) {
    await mas.focus()
    await win.keyboard.press('Enter')
    await expect(mas).toHaveCount(0)
    expect(await novedades.locator('.cab-version[aria-expanded="false"]').count()).toBeGreaterThan(0)
    // El botón se fue: el foco queda en la primera que trajo, dentro de Ajustes (si no, Escape ya no lo cerraba).
    expect(await win.evaluate(() => document.activeElement?.className)).toBe('cab-version')
  }

  const contraste = await textosBajos(novedades)
  expect(contraste.medidos).toBeGreaterThan(5)
  expect(contraste.bajos).toEqual([])
  await win.screenshot({ path: 'test-results/nvc-acerca-teclado.png' })

  // Escape cierra Ajustes: también es salir de Acerca de, así que queda visto y el punto se va.
  await win.keyboard.press('Escape')
  await expect(win.getByRole('dialog')).toHaveCount(0)
  await expect(ajustes.locator('.punto')).toHaveCount(0)
  await expect(ajustes).toHaveAttribute('aria-label', 'Ajustes')
  await app.close()
})
