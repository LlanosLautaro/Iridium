// Frente Diseño, T-170: las miniaturas como capturas, medidas con las maquetas reales de este repo (`docs/diseno/`).
// Arma un proyecto «Alfa» en una carpeta temporal con una copia de esas maquetas, abre la app sin armar (`out/`, la de
// `pnpm build`) escondida y con el motor falso, y mide tres entradas a Diseño:
//   1. La primera vez, sin capturas: las que se ven, vivas mientras se sacan; cuánto tarda en verse la primera vista,
//      cuánto en tener la captura de todas al recorrer el lienzo, la memoria y el procesador.
//   2. Al volver, en la misma sesión, después de que Diseño descargó lo vivo (30 s fuera).
//   3. Con Iridium abierto de nuevo: todas desde las capturas guardadas.
// Antes de construirlo (2026-12-05), con las 72 maquetas vivas: primera vista 0,93 s, recorrer todo 3,1 s, con todas
// cargadas +550 MB y 16 % de procesador; un prototipo de capturas, 0,24 s por maqueta y 27 KB cada una.
// No manda nada ni toca la carpeta de datos del usuario. Resultado en `tools/salida/medir-miniaturas.json`.
//   pnpm build && node --experimental-strip-types tools/medir-miniaturas.ts
import { cp, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { ElectronApplication, Page } from '@playwright/test'
import { alTerminar, conTope, electron, enPaso } from './abiertas.ts'

conTope(10)
const repo = process.cwd()
const temporal = await mkdtemp(join(tmpdir(), 'iridium-medir-mini-'))
const terminar = alTerminar(() => rm(temporal, { recursive: true, force: true }).catch(() => undefined))
const raiz = join(temporal, 'proyectos')
const datos = join(temporal, 'datos')
const proyecto = join(raiz, 'Alfa')
await mkdir(join(proyecto, 'docs'), { recursive: true })
await mkdir(datos, { recursive: true })
await cp(join(repo, 'docs', 'diseno'), join(proyecto, 'docs', 'diseno'), { recursive: true })
await writeFile(
  join(proyecto, '.proyecto.json'),
  JSON.stringify({
    version: 1,
    descripcion: 'Muestra',
    estado: 'en-desarrollo',
    etiquetas: [],
    icono: null,
    archivado: false,
    reemplazadoPor: null,
  }),
)
await writeFile(
  join(proyecto, 'docs', 'estado.md'),
  '# Estado del proyecto\n\n**Última actualización:** 2026-12-05\n\n## Hito actual\n6 — UI — en curso\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nSeguir.\n',
)
await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))

const env = {
  ...process.env,
  IRIDIUM_DATOS: datos,
  IRIDIUM_MOTOR: 'falso',
  IRIDIUM_REVISION: 'no',
  IRIDIUM_OCULTA: '1',
} as Record<string, string>
delete env.ELECTRON_RUN_AS_NODE

const memoria = async (a: ElectronApplication) =>
  Math.round(
    (await a.evaluate(async ({ app }) =>
      app.getAppMetrics().reduce((s, m) => s + m.memory.workingSetSize, 0),
    )) / 1024,
  )
/** El procesador de toda la app durante `ms`, en % de un núcleo. */
async function procesador(a: ElectronApplication, w: Page, ms: number): Promise<number> {
  await a.evaluate(({ app }) => app.getAppMetrics().map((m) => m.cpu.percentCPUUsage))
  await w.waitForTimeout(ms)
  return Math.round(
    await a.evaluate(({ app }) => app.getAppMetrics().reduce((s, m) => s + m.cpu.percentCPUUsage, 0)),
  )
}

/** Abre Iridium (en la grilla o, si ya se abrió antes, en Alfa) y marca cada `iframe` de una miniatura al cargar. */
async function abrir() {
  const app = await electron.launch({ args: ['.'], env })
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  const nav = win.getByRole('navigation', { name: 'Secciones del proyecto' })
  await win.waitForSelector('.grilla:not(.carga) .tarjeta, nav[aria-label="Secciones del proyecto"]', {
    timeout: 60_000,
  })
  if (!(await nav.isVisible())) await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await nav.waitFor()
  await win.evaluate(() => {
    new MutationObserver(() =>
      document.querySelectorAll<HTMLIFrameElement>('.di-mini iframe:not([data-visto])').forEach((f) => {
        f.dataset.visto = '1'
        f.addEventListener('load', () => (f.dataset.cargado = '1'), { once: true })
      }),
    ).observe(document.body, { childList: true, subtree: true })
  })
  await win.waitForTimeout(1500)
  return { app, win, nav }
}

/** Cuántas miniaturas a la vista (o todas) ya se ven, y cuántas de esas como captura. */
function cuantas(win: Page, todas: boolean) {
  return win.evaluate((todas) => {
    const minis = [...document.querySelectorAll('.di-mini')].filter(
      (m) => todas || m.getBoundingClientRect().top < innerHeight,
    )
    const img = (m: Element) => {
      const i = m.querySelector<HTMLImageElement>('img[data-captura]')
      return !!i && i.complete && i.naturalWidth > 0
    }
    const viva = (m: Element) => !!m.querySelector('iframe[data-cargado]')
    return {
      total: minis.length,
      listas: minis.filter((m) => img(m) || viva(m)).length,
      capturas: minis.filter(img).length,
    }
  }, todas)
}

async function hasta(win: Page, cond: () => Promise<boolean>, tope = 120_000) {
  const t = Date.now()
  while (Date.now() - t < tope) {
    if (await cond()) return Date.now() - t
    await win.waitForTimeout(25)
  }
  return -1
}

async function entrar(a: Awaited<ReturnType<typeof abrir>>, nombre: string) {
  const { app, win, nav } = a
  enPaso(`Diseño, ${nombre}`)
  const t0 = Date.now()
  await nav.getByRole('button', { name: /^Diseño/ }).click()
  await win.locator('.di-mini').first().waitFor()
  await hasta(win, async () => {
    const c = await cuantas(win, false)
    return c.total > 0 && c.listas === c.total
  })
  const primera = { ms: Date.now() - t0, ...(await cuantas(win, false)) }
  // Recorrer todo el lienzo, de a una miniatura, como quien baja mirando, hasta que todas son captura.
  const t1 = Date.now()
  const n = await win.locator('.di-mini').count()
  for (let i = 0; i < n; i++) {
    await win
      .locator('.di-mini')
      .nth(i)
      .evaluate((e) => e.scrollIntoView({ block: 'center' }))
    await win.waitForTimeout(30)
  }
  const recorrido = Date.now() - t1
  await hasta(win, async () => {
    const c = await cuantas(win, true)
    return c.capturas === c.total
  })
  const r = {
    nombre,
    miniaturas: n,
    primeraVista: primera,
    recorrerTodo: { ms: recorrido, msHastaTodasCaptura: Date.now() - t1 },
    conTodasAlaVista: {
      memoriaMB: await memoria(app),
      procesadorPct: await procesador(app, win, 3000),
      vivasCargadas: await win.evaluate(() => document.querySelectorAll('.di-mini iframe').length),
    },
  }
  console.log(JSON.stringify(r))
  await win.evaluate(() => document.querySelector('.di-mini')?.scrollIntoView())
  return r
}

try {
  enPaso('abrir Iridium')
  const a1 = await abrir()
  const antes = { memoriaMB: await memoria(a1.app), procesadorPct: await procesador(a1.app, a1.win, 3000) }
  console.log('antes de Diseño', JSON.stringify(antes))
  const primera = await entrar(a1, 'la primera vez, sin capturas')
  enPaso('33 s fuera de Diseño')
  await a1.nav.getByRole('button', { name: /^Docs/ }).click()
  await a1.win.waitForTimeout(33_000) // a los 30 s Diseño descarga lo vivo
  const volver = await entrar(a1, 'al volver, en la misma sesión')
  await a1.app.close()
  const a2 = await abrir()
  const reabierta = await entrar(a2, 'con Iridium abierto de nuevo')

  const resultado = {
    fecha: new Date().toISOString(),
    antesDeDiseno: antes,
    entradas: [primera, volver, reabierta],
  }
  await mkdir(join(repo, 'tools', 'salida'), { recursive: true })
  await writeFile(
    join(repo, 'tools', 'salida', 'medir-miniaturas.json'),
    `${JSON.stringify(resultado, null, 2)}\n`,
  )
  console.log('listo: tools/salida/medir-miniaturas.json')
} finally {
  await terminar()
}
