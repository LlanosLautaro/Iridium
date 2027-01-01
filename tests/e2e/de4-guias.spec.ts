// Las guías de cada sección (frente Demo, T-216, D-364) con la app abierta y el motor falso: Ajustes › Guías con la
// demo arriba y una fila por guía; cada guía se recorre entera desde su fila, globo por globo, y falla con el nombre
// de la marca `data-demo` que falte. Alfa tiene una pregunta, un frente con un paso «sola», maquetas y un script que
// abre la app; no tiene novedades, así que su guía es la de la sección vacía, de un globo. Las de Ideas,
// la Tienda y Enlaces (T-311) se miran sobre datos de muestra: también vacías, en la ventana más chica, y haciendo de
// verdad lo que dice cada globo.
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import { GUIAS, type PasoGuia } from '../../src/compartido/guias'
import { cerrarAbiertas, electron } from '../../tools/abiertas'
import { armarTiendaMuestra } from '../muestras/tienda'

let base: string
let raiz: string
let datos: string
let muestra: string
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

const SUELTAS = `# Ideas sueltas

## T-1 — Un sonido cuando la IA termina
Estado: nueva · Idea: usuario · Fecha: 2026-12-10

## T-2 — Un calendario de lo que se hizo
Estado: nueva · Idea: usuario · Fecha: 2026-12-09
Comentario el 2026-12-09: ¿Sirve por semana?
Respuesta el 2026-12-10: Sí, por semana se lee mejor.
`

const enlace = (id: string, url: string, titulo: string, mas: Record<string, unknown> = {}) => ({
  id,
  url,
  titulo,
  estado: 'por-ver',
  anotado: '2026-12-10T10:00:00',
  cambio: '2026-12-10T10:00:00',
  visto: null,
  resumen: 'Lo que hace.',
  noLeido: null,
  tipo: 'App',
  temas: ['diseño'],
  proyectos: [],
  nota: '',
  fue: null,
  porque: null,
  historia: [],
  deUsuario: [],
  propuesto: null,
  ...mas,
})
const ENLACES = [
  enlace('a', 'https://ejemplo.org/pizarra', 'Una pizarra infinita'),
  enlace('b', 'https://ejemplo.org/colores', 'Paletas de colores', { anotado: '2026-12-09T10:00:00' }),
  enlace('c', 'https://ejemplo.org/viejo', 'Un editor de antes', {
    estado: 'descartado',
    porque: 'pide cuenta',
    historia: [{ estado: 'descartado', cuando: '2026-12-08T10:00:00', porque: 'pide cuenta' }],
  }),
]

const carpetaIdeas = () => join(raiz, '.iridium', 'Ideas')

/** Ideas y enlaces de muestra en la carpeta Ideas. */
async function conDatos() {
  await mkdir(carpetaIdeas(), { recursive: true })
  await writeFile(join(carpetaIdeas(), 'sueltas.md'), SUELTAS)
  await writeFile(
    join(carpetaIdeas(), 'enlaces.json'),
    JSON.stringify({
      version: 1,
      vocabulario: { tipos: ['App'], temas: ['diseño'] },
      mudanza: {
        plugin: '2026-12-01',
        ideas: [],
        avisoVisto: true,
        etiquetas: {},
        cuentas: { plugin: 0, ideas: 0 },
      },
      enlaces: ENLACES,
    }),
  )
}

async function abrir(tienda = true): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_OCULTA: '1',
    // Nada de la PC ni de internet: el portapapeles, el navegador, los sitios y la Tienda, de muestra.
    IRIDIUM_PORTAPAPELES: 'falso',
    IRIDIUM_NAVEGADOR: 'falso',
    IRIDIUM_VISTA_PREVIA: 'falsa',
    IRIDIUM_LOCALAPPDATA: join(base, 'local'),
    ...(tienda ? { IRIDIUM_TIENDA_MUESTRA: muestra } : { IRIDIUM_TIENDA: 'no' }),
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  if (tienda) delete env.IRIDIUM_TIENDA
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
  muestra = join(base, 'muestra')
  await armarTiendaMuestra(muestra)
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
  await cerrarAbiertas()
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

/** El globo entero dentro de la ventana y sin tapar lo que señala. */
async function bienUbicado(win: Page, id: string, n: number, marcas: readonly string[]) {
  await expect
    .poll(
      () =>
        win.evaluate(
          ([id, n, ms]) => {
            const g = document.querySelector(`[data-guia="${id}"][data-guia-paso="${n}"]`)
            const el = (ms as string[])
              .flatMap((m) => [...document.querySelectorAll(`[data-demo="${m}"]`)])
              .find((e) => e.getBoundingClientRect().height > 0)
            if (!g || !el) return 'falta el globo o la marca'
            const a = g.getBoundingClientRect()
            const b = el.getBoundingClientRect()
            if (a.left < 0 || a.top < 0 || a.right > innerWidth || a.bottom > innerHeight)
              return 'el globo se sale de la ventana'
            if (b.top < 0 || b.bottom > innerHeight) return 'lo señalado no está a la vista'
            const separados = a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom
            return separados ? 'bien' : 'el globo tapa lo que señala'
          },
          [id, n, [...marcas]] as const,
        ),
      { message: `${id}, paso ${n}`, timeout: 5_000 },
    )
    .toBe('bien')
}

async function verGuia(win: Page, id: string) {
  await abrirGuias(win)
  const fila = win.locator(`[data-guia-fila="${id}"]`)
  await fila.hover()
  await fila.getByRole('button', { name: /^Ver la guía de/ }).click()
}

const NUEVAS = GUIAS.filter((g) => ['ideas', 'tienda', 'enlaces'].includes(g.id))

test('Ajustes › Guías: la demo arriba y las once guías, cada una recorrida entera', async () => {
  test.setTimeout(200_000)
  await conDatos()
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

test('sin un proyecto, las guías de un proyecto dicen qué falta y las del inicio y Ajustes se abren', async () => {
  test.setTimeout(60_000)
  await rm(join(raiz, 'Alfa'), { recursive: true, force: true })
  const { win } = await abrir(false)
  await abrirGuias(win)
  await expect(win.locator('[data-guia-fila="revision"]')).toContainText(
    'Necesita un proyecto: haz la demo o crea uno',
  )
  await expect(win.locator('[data-guia-fila="revision"]').getByRole('button')).toHaveCount(0)
  for (const id of ['ideas', 'biblioteca', 'enlaces'])
    await expect(win.locator(`[data-guia-fila="${id}"]`).getByRole('button')).toHaveCount(1)
  // Sin catálogo la Tienda no aparece, y su guía tampoco.
  await expect(win.locator('[data-guia-fila="tienda"]')).toHaveCount(0)
  await expect(win.locator('[data-guia-fila="ajustes"]').getByRole('button')).toHaveCount(1)
})

for (const [nombre, width, height] of [
  ['grande', 1440, 900],
  ['chica', 1024, 640],
] as const)
  test(`Ideas, la Tienda y Enlaces en la ventana ${nombre}: cada globo, junto a lo que nombra y entero`, async () => {
    test.setTimeout(120_000)
    await conDatos()
    const { win } = await abrir()
    await win.setViewportSize({ width, height })
    await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible({ timeout: 15_000 })
    for (const g of NUEVAS) {
      await verGuia(win, g.id)
      for (const [i, paso] of g.pasos.entries()) {
        const globo = win.locator(`[data-guia="${g.id}"][data-guia-paso="${i + 1}"]`)
        await expect(globo).toBeVisible({ timeout: 10_000 })
        await expect(globo).toContainText(`${i + 1} de ${g.pasos.length}`)
        // Sin una idea abierta, el del comentario señala la idea.
        const marcas = paso.marcas.filter((m) => m !== 'comentar-idea').slice(0, 1)
        await bienUbicado(win, g.id, i + 1, marcas)
        await win.screenshot({ path: `test-results/t311-${nombre}-${g.id}-${i + 1}.png` })
        await globo.getByRole('button', { name: /^(Continuar|Terminar)$/ }).click()
      }
      await expect(win.locator('[data-guia]')).toHaveCount(0)
    }
  })

test('Ideas, la Tienda y Enlaces vacías: un globo solo que dice qué va a haber', async () => {
  test.setTimeout(90_000)
  await rm(join(muestra, 'catalogo', 'apps'), { recursive: true, force: true })
  const indice = join(muestra, 'catalogo', 'catalogo.json')
  await writeFile(indice, JSON.stringify({ ...JSON.parse(await readFile(indice, 'utf8')), apps: [] }))
  const { win } = await abrir()
  await win.setViewportSize({ width: 1024, height: 640 })
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible({ timeout: 15_000 })
  for (const g of NUEVAS) {
    await verGuia(win, g.id)
    const globo = win.locator(`[data-guia="${g.id}"][data-guia-paso="1"]`)
    await expect(globo).toBeVisible({ timeout: 10_000 })
    await expect(globo).toContainText('1 de 1')
    await expect(globo).toContainText((g.vacia?.detalle ?? 'sin vacía').replaceAll('**', ''))
    await bienUbicado(win, g.id, 1, g.vacia?.marcas ?? [])
    await win.screenshot({ path: `test-results/t311-vacia-${g.id}.png` })
    await globo.getByRole('button', { name: 'Terminar' }).click()
  }
})

test('lo que dicen los globos de Ideas, la Tienda y Enlaces pasa de verdad', async () => {
  test.setTimeout(120_000)
  await conDatos()
  const { app, win } = await abrir()
  const copiar = (t: string) =>
    app.evaluate((_e, x) => {
      ;(globalThis as { portapapeles?: string }).portapapeles = x
    }, t)
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible({ timeout: 15_000 })

  // Ideas: abrir trae Aprobar y Rechazar; clic derecho, Mover; el comentario queda; el botón la cita sin enviar.
  await win.keyboard.press('Control+3')
  const ideas = win.getByRole('region', { name: 'Ideas', exact: true }).first()
  const idea = win.locator('[data-demo="idea"]')
  await expect(idea).toContainText('Un sonido')
  await expect(win.locator('.idp-item', { hasText: 'Un calendario' })).toContainText('Con respuesta')
  await idea.locator('.idp-abrir').click({ button: 'right' })
  await expect(win.getByRole('menuitem', { name: 'Mover a un proyecto' })).toBeVisible()
  await win.keyboard.press('Escape')
  await win.locator('[data-demo="enviar-idea"]').click({ force: true })
  await expect(win.locator('.compositor')).toContainText('Un sonido')
  await idea.locator('.idp-abrir').click()
  await expect(ideas.getByRole('button', { name: 'Aprobar', exact: true })).toBeVisible()
  await expect(ideas.getByRole('button', { name: 'Rechazar', exact: true })).toBeVisible()
  await ideas.getByRole('textbox', { name: 'Comentar esta idea' }).fill('Que se pueda apagar')
  await ideas.getByRole('button', { name: 'Comentar', exact: true }).click()
  await expect(idea).toContainText('Comentada')
  // Con la idea abierta, en la ventana chica, el globo del comentario va junto al campo, sin taparlo.
  await win.setViewportSize({ width: 1024, height: 640 })
  await verGuia(win, 'ideas')
  for (const n of [1, 2])
    await win.locator(`[data-guia-paso="${n}"]`).getByRole('button', { name: 'Continuar' }).click()
  await bienUbicado(win, 'ideas', 3, ['comentar-idea'])
  await win.screenshot({ path: 'test-results/t311-idea-abierta.png' })
  await win.getByRole('button', { name: 'Salir de la guía' }).click()
  await win.setViewportSize({ width: 1440, height: 900 })
  // Un enlace pegado queda en Para revisar; su tilde lo marca visto.
  const campo = ideas.getByRole('textbox', { name: 'Anotar una idea o un enlace' })
  await campo.fill('https://ejemplo.org/nuevo')
  await campo.press('Enter')
  const revisar = win.getByRole('region', { name: 'Para revisar' })
  const nuevo = revisar.locator('.idp-item').first()
  await nuevo.hover()
  await nuevo.getByRole('button', { name: 'Ya lo vi' }).click()
  await expect(nuevo).toContainText('Visto')

  // La Tienda: con una ficha abierta, la guía vuelve a la lista.
  await win.keyboard.press('Control+5')
  await win.locator('.fila[data-app="alfa"]').click()
  await expect(win.locator('.ficha-app')).toBeVisible()
  await expect(win.getByRole('button', { name: 'Instalar', exact: true })).toBeVisible()
  await verGuia(win, 'tienda')
  await win.getByRole('button', { name: 'Continuar', exact: true }).click()
  await bienUbicado(win, 'tienda', 2, ['app-tienda'])
  await win.getByRole('button', { name: 'Terminar', exact: true }).click()

  // Enlaces: con algo buscado que no está, la guía igual encuentra un enlace que señalar.
  await win.keyboard.press('Control+6')
  const buscar = win.getByRole('searchbox', { name: 'Buscar o anotar un enlace' })
  await buscar.fill('nada parecido')
  await expect(win.locator('.en-fila')).toHaveCount(0)
  await verGuia(win, 'enlaces')
  await win.getByRole('button', { name: 'Continuar', exact: true }).click()
  await bienUbicado(win, 'enlaces', 2, ['enlace'])
  await expect(buscar).toHaveValue('')
  await win.getByRole('button', { name: 'Salir de la guía' }).click()
  // Copiar con la sección abierta lo anota; uno del historial avisa; apagado, no anota.
  await win.waitForTimeout(1500)
  await copiar('https://ejemplo.org/copiado')
  await expect(win.locator('.en-fila[data-demo="enlace"] .en-abrir')).toHaveAttribute(
    'title',
    'https://ejemplo.org/copiado',
  )
  await copiar('https://ejemplo.org/viejo')
  await expect(win.locator('.recuadro', { hasText: 'Ya lo tuviste' })).toContainText('pide cuenta')
  await win.locator('[data-demo="enlace"] .en-abrir').click()
  const ficha = win.locator('.ficha-enlace')
  await ficha.getByRole('button', { name: 'En uso' }).click()
  await expect(ficha.getByRole('button', { name: 'En uso' })).toHaveAttribute('aria-pressed', 'true')
  await win.locator('[data-demo="anotando-enlaces"]').click()
  const antes = await win.locator('.en-fila').count()
  await copiar('https://ejemplo.org/apagado')
  await win.waitForTimeout(2500)
  await expect(win.locator('.en-fila')).toHaveCount(antes)
})
