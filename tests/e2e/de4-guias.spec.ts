// Las guías de cada sección (frente Demo, T-216, D-364) con la app abierta y el motor falso: Ajustes › Guías con la
// demo arriba y una fila por guía; cada guía se recorre entera desde su fila, globo por globo, y falla con el nombre
// de la marca `data-demo` que falte. Alfa tiene una pregunta, un frente con un paso «sola», maquetas y un script que
// abre la app; no tiene novedades, así que su guía es la de la sección vacía, de un globo.
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, _electron as electron, expect, type Page, test } from '@playwright/test'
import { GUIAS, type PasoGuia } from '../../src/compartido/guias'

let base: string
let raiz: string
let datos: string
let abierta: ElectronApplication | null = null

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

**Última actualización:** 2026-12-16

## Hito actual
10 — Operación — en curso

## Módulos
| Frente | Tipo | Paso | Estado |
|---|---|---|---|
| Galería (\`modulos/galeria/estado.md\`) | sección | 7. Construcción | en curso |

## Preguntas abiertas
- **Q-1 — ¿La galería muestra una grilla o una lista?**
  Tipo: decisión
  Decide: cómo se ven las fotos al abrir.
  Opciones:
  A) Grilla (recomendada: se ven mejor) — sigo con la grilla
  B) Lista — entran más

## Próximo paso
Seguir con la Galería.
`

const GALERIA = `# Estado del módulo: Galería

**Última actualización:** 2026-12-16

## Ruta
- [x] Importar las fotos de una carpeta
- [ ] Ver las fotos en una grilla (mediano, sola)
`

const SCRIPTS = `# Scripts

## Abrir la app
La versión armada, con los últimos cambios.
**Ejecutar:** \`dist/Alfa.exe\`
**Marca:** ejecutar · escritorio
`

const REVISION = `# R-1 — el botón queda muy abajo
<!-- id: 1b7c1f0e-0000-4000-8000-000000000001 -->

**Estado:** abierto
**Página:** index.html

## Comentario
el botón queda muy abajo

## Historia
- 2026-12-16 10:00 — dejado
`

async function abrir(): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_OCULTA: '1',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  abierta = app
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return { app, win }
}

test.beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-e2e-de4-'))
  raiz = join(base, 'PROYECTOS')
  datos = join(base, 'datos')
  await cp(join(import.meta.dirname, '..', 'muestras', 'diseno'), join(raiz, 'Alfa'), { recursive: true })
  const archivos: Record<string, string> = {
    '.proyecto.json': ficha,
    'docs/README.md': '# Docs\n\n**Framework:** 2026-12-16\n',
    'docs/estado.md': ESTADO,
    'docs/trabajo.md': '# Trabajo\n',
    'docs/modulos/galeria/estado.md': GALERIA,
    'docs/scripts.md': SCRIPTS,
    'dist/Alfa.exe': '',
    'docs/revision/R-1.md': REVISION,
  }
  for (const [ruta, texto] of Object.entries(archivos)) {
    await mkdir(join(raiz, 'Alfa', ruta, '..'), { recursive: true })
    await writeFile(join(raiz, 'Alfa', ruta), texto)
  }
  await mkdir(datos, { recursive: true })
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
})

test.afterEach(async () => {
  const app = abierta
  abierta = null
  // Cerrarla como en las otras pruebas de la demo; si no cierra en 10 s, a la fuerza.
  await Promise.race([app?.close(), new Promise((ok) => setTimeout(ok, 10_000))]).catch(() => {})
  try {
    app?.process().kill()
  } catch {}
  await rm(base, { recursive: true, force: true, maxRetries: 5 }).catch(() => {})
})

async function abrirGuias(win: Page) {
  if ((await win.locator('.capa-ajustes').count()) === 0) await win.locator('.boton-ajustes').click()
  await win.getByRole('dialog').getByRole('button', { name: 'Guías' }).click()
  await expect(win.getByRole('dialog', { name: 'Guías' })).toBeVisible()
}

/** Las marcas del paso que están en la pantalla; vacío si falta. */
const marcasEnPantalla = (win: Page, paso: PasoGuia) =>
  win.evaluate(
    (ms) => ms.filter((m) => document.querySelector(`[data-demo="${m}"]`) !== null),
    [...paso.marcas],
  )

test('Ajustes › Guías: la demo arriba y las ocho guías, cada una recorrida entera', async () => {
  test.setTimeout(150_000)
  const { win } = await abrir()
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible({ timeout: 15_000 })
  await abrirGuias(win)
  const dialogo = win.getByRole('dialog', { name: 'Guías' })
  await expect(dialogo.locator('[data-demo="capacidad-demo"]')).toContainText('Tu primer proyecto')
  await expect(dialogo).toContainText('Se miran sobre Alfa')
  await expect(dialogo.locator('[data-guia-fila]')).toHaveCount(GUIAS.length)
  await win.screenshot({ path: 'test-results/de4-ajustes-guias.png' })
  // Capacidades ya no tiene la demo.
  await win.getByRole('dialog').getByRole('button', { name: 'Capacidades' }).click()
  await expect(win.locator('[data-demo="capacidad-demo"]')).toHaveCount(0)

  for (const g of GUIAS) {
    await abrirGuias(win)
    const fila = win.locator(`[data-guia-fila="${g.id}"]`)
    await fila.hover()
    await fila.getByRole('button', { name: `Ver la guía de ${g.nombre}` }).click()
    const vacia = g.id === 'novedades'
    const pasos = vacia && g.vacia ? [g.vacia] : g.pasos
    for (const [i, paso] of pasos.entries()) {
      const n = i + 1
      const globo = win.locator(`[data-guia="${g.id}"][data-guia-paso="${n}"]`)
      await expect(globo, `la guía ${g.id} no llegó al paso ${n}`).toBeVisible({ timeout: 10_000 })
      await expect(globo).toContainText(`${n} de ${pasos.length}`)
      await expect
        .poll(() => marcasEnPantalla(win, paso), {
          message: `${g.id}, paso ${n}: falta la marca ${paso.marcas.join(' o ')}`,
          timeout: 5_000,
        })
        .not.toHaveLength(0)
      await expect(globo, `${g.id}, paso ${n}: el globo no está junto a su marca`).toHaveAttribute(
        'data-guia-ubicado',
        'si',
      )
      // La guía de Ajustes señala sus pestañas: el globo va encima de la ventana.
      if (g.id === 'ajustes') await expect(globo).toHaveClass(/sobre-ventana/)
      if (n === 1 || (g.id === 'revision' && n === 3) || (g.id === 'ajustes' && n === 2))
        await win.screenshot({ path: `test-results/de4-guia-${g.id}-${n}.png` })
      const ultimo = n === pasos.length
      await globo.getByRole('button', { name: ultimo ? 'Terminar' : 'Continuar' }).click()
    }
    await expect(win.locator(`[data-guia="${g.id}"]`)).toHaveCount(0)
  }

  // Las que se terminaron quedan como vistas, en esta PC.
  const demo = JSON.parse(await readFile(join(datos, 'demo.json'), 'utf8'))
  expect([...demo.guias].sort()).toEqual(GUIAS.map((g) => g.id).sort())
  await abrirGuias(win)
  await expect(win.locator('[data-guia-fila="revision"]')).toContainText('vista')
})

test('Salir de la guía te deja donde estás, sin marcarla vista; sin proyectos, las de un proyecto no se abren', async () => {
  test.setTimeout(60_000)
  const { win } = await abrir()
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible({ timeout: 15_000 })
  await abrirGuias(win)
  const fila = win.locator('[data-guia-fila="diseno"]')
  await fila.hover()
  await fila.getByRole('button', { name: 'Ver la guía de Diseño' }).click()
  const globo = win.locator('[data-guia="diseno"][data-guia-paso="1"]')
  await expect(globo).toBeVisible({ timeout: 10_000 })
  await expect(win.locator('[data-demo="seccion-diseno"]')).toHaveClass(/senalado-suave/)
  await globo.getByRole('button', { name: 'Salir de la guía' }).click()
  await expect(win.locator('[data-guia]')).toHaveCount(0)
  // Queda en Diseño, para usarlo.
  await expect(win.locator('[data-demo="seccion-diseno"]')).toHaveAttribute('aria-current', 'page')
  await expect(win.locator('[data-demo="seccion-diseno"]')).not.toHaveClass(/senalado-suave/)
  await abrirGuias(win)
  await expect(win.locator('[data-guia-fila="diseno"]')).not.toContainText('vista')
})

test('sin un proyecto, las guías de un proyecto dicen qué falta y Biblioteca y Ajustes se abren', async () => {
  test.setTimeout(60_000)
  await rm(join(raiz, 'Alfa'), { recursive: true, force: true })
  const { win } = await abrir()
  await abrirGuias(win)
  await expect(win.locator('[data-guia-fila="revision"]')).toContainText(
    'Necesita un proyecto: haz la demo o crea uno',
  )
  await expect(win.locator('[data-guia-fila="revision"]').getByRole('button')).toHaveCount(0)
  await expect(win.locator('[data-guia-fila="biblioteca"]').getByRole('button')).toHaveCount(1)
  await expect(win.locator('[data-guia-fila="ajustes"]').getByRole('button')).toHaveCount(1)
})
