// OR-I2 con la app abierta y el motor falso: un número que manda (gris, o amarillo con «!» solo si algo frena) y la
// Bandeja de entrada con filtros por frente y las preguntas en pausa al final (04-ux.md › W-1, W-2, W-5; D-100).
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

let raiz: string
let datos: string

async function proyecto(nombre: string, archivos: Record<string, string>) {
  for (const [ruta, texto] of Object.entries(archivos)) {
    await mkdir(join(raiz, nombre, ruta, '..'), { recursive: true })
    await writeFile(join(raiz, nombre, ruta), texto)
  }
}
const ficha = JSON.stringify({
  version: 1,
  descripcion: 'Un proyecto',
  estado: 'en-desarrollo',
  etiquetas: [],
  icono: null,
  archivado: false,
  reemplazadoPor: null,
})

const estado = (preguntas: string) => `# Estado del proyecto

**Última actualización:** 2026-11-06

## Hito actual
10 — Operación — en curso

## Preguntas abiertas
${preguntas}

## Próximo paso
Seguir.
`

const ALFA = estado(`- **Q-1 — ¿Lista o grilla?**
  Tipo: decisión
  Contexto: la pantalla principal.
  Opciones: A) Lista (recomendada: entra más) · B) Grilla
- **Q-2 — Invitá a la otra persona al repo**
  Tipo: tarea · frena · Frente: Compartir
  Contexto: sin la invitación no ve las versiones.
  - [ ] La invité
- **Q-3 — ¿Lo vemos más adelante?**
  Tipo: consulta · en pausa
  Contexto: cuando termine Orden.
- **Q-4 — Probá la tarjeta**
  Tipo: prueba · Frente: Compartir
  Contexto: con la última versión.
  - [ ] Se ve la cuenta`)

const BETA = estado(`- **Q-1 — ¿Qué nombre le ponemos?**
  Tipo: consulta
  Contexto: para la ficha.`)

async function abrir(): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return { app, win }
}

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  await proyecto('Alfa', { '.proyecto.json': ficha, 'docs/estado.md': ALFA })
  await proyecto('Beta', { '.proyecto.json': ficha, 'docs/estado.md': BETA })
})

test.afterEach(async () => {
  await cerrarAbiertas()
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

test('un número que manda: el total en el inicio, la cuenta de cada tarjeta y pestaña; amarillo solo si frena', async () => {
  const { app, win } = await abrir()
  // El total de los dos proyectos, sin la en pausa (3 de Alfa y 1 de Beta); amarillo porque una de Alfa frena.
  const inicio = win.getByRole('button', { name: /^Inicio/ })
  await expect(inicio).toHaveAttribute('aria-label', /^Inicio, 4 en la bandeja; una frena/)
  await expect(inicio.locator('.punto')).toHaveClass(/ambar/)
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' }).locator('.cuenta')).toHaveClass(/frena/)
  const beta = win.locator('.tarjeta', { hasText: 'Beta' }).locator('.cuenta')
  await expect(beta).toHaveText('1')
  await expect(beta).not.toHaveClass(/frena/)
  // Los íconos de la barra no repiten el número.
  await expect(win.getByRole('navigation', { name: 'Secciones' }).locator('.punto')).toHaveCount(0)
  await win.screenshot({ path: 'test-results/or2-proyectos.png' })

  await win.locator('.tarjeta', { hasText: 'Beta' }).click()
  const pestana = win.locator('.barra-proyectos .proy', { hasText: 'Beta' }).locator('.cuenta')
  await expect(pestana).toHaveText('1')
  await expect(pestana).not.toHaveClass(/frena/)
  await app.close()
})

test('la Bandeja: filtros por frente con su cuenta, solo lo que frena en ámbar y las en pausa al final, plegadas', async () => {
  const { app, win } = await abrir()
  // Alfa tiene preguntas: se entra por su Bandeja (sin la Bandeja de todos, D-111).
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await expect(win.locator('[data-seccion="pendientes"] .cabecera h1')).toHaveText(/^Bandeja de entrada/)

  const filtros = win.getByRole('group', { name: 'Filtrar por frente' }).getByRole('button')
  await expect(filtros).toHaveText(['Todos 3', 'Núcleo 1', 'Compartir 2'])
  await expect(filtros.first()).toHaveAttribute('aria-pressed', 'true')

  // Solo la que frena lleva el ámbar.
  await expect(win.locator('.pregunta.frena')).toHaveCount(1)
  await expect(win.locator('.pregunta.frena')).toHaveAttribute('data-q', 'Q-2')
  // La en pausa, al final y plegada.
  const pausa = win.locator('.en-pausa')
  await expect(pausa.locator('summary')).toHaveText(/En pausa\s*1/)
  await expect(pausa.locator('.pregunta[data-q="Q-3"]')).toBeHidden()
  await win.screenshot({ path: 'test-results/or2-bandeja.png' })

  await win.getByRole('button', { name: 'Compartir 2' }).click()
  await expect(win.locator('.grupo-q:not(.en-pausa) .pregunta')).toHaveCount(2)
  await expect(win.locator('.pregunta[data-q="Q-1"]')).toHaveCount(0)
  await win.getByRole('button', { name: 'Núcleo 1' }).click()
  await expect(win.locator('.grupo-q:not(.en-pausa) .pregunta')).toHaveCount(1)
  await expect(win.locator('.pregunta[data-q="Q-1"]')).toBeVisible()

  await pausa.locator('summary').click()
  await expect(pausa.locator('.pregunta[data-q="Q-3"]')).toBeVisible()
  await win.screenshot({ path: 'test-results/or2-bandeja-pausa.png' })

  // Beta, con un solo frente: sin filtros.
  await win.keyboard.press('Control+1')
  await win.locator('.tarjeta', { hasText: 'Beta' }).click()
  await expect(win.locator('.zona-principal')).toHaveAttribute('aria-label', 'Beta')
  await expect(win.locator('[data-seccion="pendientes"] .pregunta').first()).toBeVisible()
  await expect(win.getByRole('group', { name: 'Filtrar por frente' })).toHaveCount(0)
  await app.close()
})

test('R-243: lo plegado del final (en pausa, para probar) sale solo en su frente y en Todos, con su número', async () => {
  const preguntas = `- **Q-1 — ¿Lista o grilla?**
  Tipo: consulta
  Contexto: la pantalla principal.
- **Q-2 — ¿A quién se lo mando?**
  Tipo: consulta · Frente: Compartir
  Contexto: la primera versión.
- **Q-3 — ¿Lo vemos más adelante?**
  Tipo: consulta · en pausa · Frente: Compartir
  Contexto: cuando termine Orden.
- **Q-4 — ¿Y esto otro?**
  Tipo: consulta · en pausa · Frente: Compartir
  Contexto: cuando termine Orden.
- **Q-5 — ¿Por fecha o por nombre?**
  Tipo: consulta · Frente: Orden
  Contexto: la lista.
- **Q-6 — Probá el orden**
  Tipo: prueba · provisional · Frente: Orden
  Contexto: con el uso.
  - [ ] Anda`
  await proyecto('Delta', {
    '.proyecto.json': ficha,
    'docs/estado.md': estado(preguntas),
    'docs/respuestas/Q-6.md':
      '# Q-6 — Probá el orden\n\n**Opción:** Aprobada provisionalmente\n\n> Procesada el 2026-12-02 → provisional\n',
  })
  const { app, win } = await abrir()
  await win.locator('.tarjeta', { hasText: 'Delta' }).click()
  const pausa = win.locator('.en-pausa:not(.para-probar)')
  const probar = win.locator('.para-probar')
  const elegir = async (nombre: string) => {
    await win.getByRole('button', { name: nombre }).click()
    await expect(win.getByRole('button', { name: nombre })).toHaveAttribute('aria-pressed', 'true')
  }

  // Todos: salen todas.
  await expect(pausa.locator('summary')).toHaveText(/En pausa\s*2$/)
  await expect(probar.locator('summary')).toHaveText(/Para probar con el uso\s*1$/)

  // El Núcleo no tiene ninguna: no sale ningún grupo plegado.
  await elegir('Núcleo 1')
  await expect(win.locator('.pregunta[data-q="Q-1"]')).toBeVisible()
  await expect(win.locator('.en-pausa')).toHaveCount(0)

  // Compartir: sus dos en pausa, y nada para probar.
  await elegir('Compartir 1')
  await expect(pausa.locator('summary')).toHaveText(/En pausa\s*2$/)
  await expect(pausa.locator('.pregunta')).toHaveCount(2)
  await expect(probar).toHaveCount(0)

  // Orden: la suya para probar, y ninguna en pausa.
  await elegir('Orden 1')
  await expect(pausa).toHaveCount(0)
  await expect(probar.locator('summary')).toHaveText(/Para probar con el uso\s*1$/)

  await elegir('Todos 3')
  await expect(win.locator('.en-pausa .pregunta')).toHaveCount(3)
  await app.close()
})

test('T-390: un frente solo con preguntas en pausa, o para probar, se elige, y el filtro se queda en él', async () => {
  const abierta = `- **Q-1 — ¿A quién se lo mando?**
  Tipo: consulta · Frente: Compartir
  Contexto: la primera versión.`
  const enPausa = `- **Q-2 — ¿Lo vemos más adelante?**
  Tipo: consulta · en pausa · Frente: Orden
  Contexto: cuando termine Perfil.`
  const paraProbar = `- **Q-3 — Probá el perfil**
  Tipo: prueba · provisional · Frente: Perfil
  Contexto: con el uso.
  - [ ] Anda`
  const deOrden = `- **Q-4 — ¿Por fecha o por nombre?**
  Tipo: consulta · Frente: Orden
  Contexto: la lista.`
  await proyecto('Delta', {
    '.proyecto.json': ficha,
    'docs/estado.md': estado([abierta, enPausa, paraProbar, deOrden].join('\n')),
    'docs/respuestas/Q-3.md':
      '# Q-3 — Probá el perfil\n\n**Opción:** Aprobada provisionalmente\n\n> Procesada el 2026-12-02 → provisional\n',
  })
  // Con abiertas en un solo frente y una en pausa en otro.
  await proyecto('Gamma', { '.proyecto.json': ficha, 'docs/estado.md': estado(`${abierta}\n${enPausa}`) })
  const { app, win } = await abrir()
  await win.locator('.tarjeta', { hasText: 'Delta' }).click()
  const filtros = win.getByRole('group', { name: 'Filtrar por frente' }).getByRole('button')
  const preguntas = win.locator('[data-seccion="pendientes"] .pregunta')
  const codigos = () => preguntas.evaluateAll((qs) => qs.map((q) => q.getAttribute('data-q')))
  await expect(filtros).toHaveText(['Todos 2', 'Compartir 1', 'Orden 1', 'Perfil'])
  // Con y sin número, el nombre y el subrayado quedan a la misma altura.
  const alturas = await filtros.evaluateAll((bs) =>
    bs.map((b) => {
      const nombre = document.createRange()
      nombre.selectNode(b.firstChild as Node)
      return [b.getBoundingClientRect().bottom, nombre.getBoundingClientRect().top]
        .map((y) => y.toFixed(1))
        .join()
    }),
  )
  expect(new Set(alturas).size).toBe(1)
  await win
    .locator('[data-seccion="pendientes"] .cabecera')
    .screenshot({ path: 'test-results/t390-filtros.png' })

  // Orden, elegido, se queda sin preguntas abiertas: el filtro sigue en él, sin número, con la suya en pausa.
  await filtros.nth(2).click()
  await expect.poll(codigos).toEqual(['Q-4', 'Q-2'])
  await proyecto('Delta', { 'docs/estado.md': estado([abierta, enPausa, paraProbar].join('\n')) })
  await expect(filtros).toHaveText(['Todos 1', 'Compartir 1', 'Orden', 'Perfil'])
  await expect(filtros.nth(2)).toHaveAttribute('aria-pressed', 'true')
  await expect.poll(codigos).toEqual(['Q-2'])
  await win.locator('.en-pausa summary').click()
  await expect(preguntas).toBeVisible()

  // Perfil, solo con una para probar; Compartir, solo con su abierta.
  await filtros.nth(3).click()
  await expect.poll(codigos).toEqual(['Q-3'])
  await expect(win.locator('.para-probar summary')).toHaveText(/Para probar con el uso\s*1$/)
  await filtros.nth(1).click()
  await expect.poll(codigos).toEqual(['Q-1'])

  await win.keyboard.press('Control+1')
  await win.locator('.tarjeta', { hasText: 'Gamma' }).click()
  await expect(filtros).toHaveText(['Todos 1', 'Compartir 1', 'Orden'])
  await filtros.nth(2).click()
  await expect.poll(codigos).toEqual(['Q-2'])
  await app.close()
})

test('R-55: el frente elegido en la Bandeja queda al cambiar de proyecto y al cerrar Iridium', async () => {
  let { app, win } = await abrir()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await win.getByRole('button', { name: 'Compartir 2' }).click()
  await expect(win.locator('.grupo-q:not(.en-pausa) .pregunta')).toHaveCount(2)

  // A Beta y de vuelta a Alfa por su pestaña: sigue en Compartir.
  await win.keyboard.press('Control+1')
  await win.locator('.tarjeta', { hasText: 'Beta' }).click()
  await expect(win.locator('.zona-principal')).toHaveAttribute('aria-label', 'Beta')
  await win.locator('.barra-proyectos .proy', { hasText: 'Alfa' }).getByRole('tab').click()
  await expect(win.getByRole('button', { name: 'Compartir 2' })).toHaveAttribute('aria-pressed', 'true')
  await expect(win.locator('.grupo-q:not(.en-pausa) .pregunta')).toHaveCount(2)
  await app.close()

  // Al abrir de nuevo, Alfa vuelve en Compartir.
  ;({ app, win } = await abrir())
  await expect(win.locator('.zona-principal')).toHaveAttribute('aria-label', 'Alfa')
  await expect(win.getByRole('button', { name: 'Compartir 2' })).toHaveAttribute('aria-pressed', 'true')
  await expect(win.locator('.pregunta[data-q="Q-1"]')).toHaveCount(0)
  // Todos no se guarda: es lo de siempre.
  await win.getByRole('button', { name: 'Todos 3' }).click()
  await expect(win.locator('.pregunta[data-q="Q-1"]')).toBeVisible()
  await app.close()
})

test('Q-165: entre varias pestañas, la elegida se distingue (su fondo y su nombre en blanco)', async () => {
  const { app, win } = await abrir()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await win.keyboard.press('Control+1')
  await win.locator('.tarjeta', { hasText: 'Beta' }).click()
  const fondo = (n: string) =>
    win.locator('.barra-proyectos .proy', { hasText: n }).evaluate((e) => {
      const c = getComputedStyle(e)
      return { fondo: c.backgroundColor, letra: c.color }
    })
  const elegida = await fondo('Beta')
  const otra = await fondo('Alfa')
  expect(elegida.fondo).not.toBe(otra.fondo)
  expect(elegida.letra).not.toBe(otra.letra)
  await win.locator('.barra-proyectos').screenshot({ path: 'test-results/q165-pestanas.png' })
  await app.close()
})

test('T-266: con la ventana angosta y muchos frentes, los filtros quedan en un renglón y el elegido a la vista', async () => {
  const frentes = [
    'Apariencia',
    'Compartir',
    'Diseño',
    'Frentes',
    'Mascotas',
    'Paridad',
    'Preguntas',
    'Tienda',
    'Zeta',
  ]
  const preguntas = frentes
    .map(
      (f, i) =>
        `- **Q-${i + 1} — Probá lo de ${f}**\n  Tipo: prueba · Frente: ${f}\n  Contexto: con la última versión.\n  - [ ] Anda`,
    )
    .join('\n')
  await proyecto('Gamma', { '.proyecto.json': ficha, 'docs/estado.md': estado(preguntas) })
  const { app, win } = await abrir()
  await win.setViewportSize({ width: 1024, height: 700 })
  await win.locator('.tarjeta', { hasText: 'Gamma' }).click()
  const grupo = win.getByRole('group', { name: 'Filtrar por frente' })
  const filtros = grupo.getByRole('button')
  await expect(filtros).toHaveCount(frentes.length + 1)

  // Un solo renglón: todos a la misma altura, y el grupo no pasa del alto de uno.
  const cajas = await filtros.evaluateAll((bs) => bs.map((b) => b.getBoundingClientRect().top))
  expect(new Set(cajas.map(Math.round)).size).toBe(1)
  const alto = (await grupo.boundingBox())!.height
  const altoFiltro = (await filtros.first().boundingBox())!.height
  expect(alto).toBeLessThan(altoFiltro * 1.5)
  // No entran: el renglón se desplaza de costado.
  expect(await grupo.evaluate((g) => g.scrollWidth > g.clientWidth)).toBe(true)
  // Lo que no entra, a la derecha: ese lado se desvanece.
  await expect(grupo).toHaveClass(/mas-der/)
  await expect(grupo).not.toHaveClass(/mas-izq/)
  await win.screenshot({ path: 'test-results/t266-filtros-en-linea.png' })

  // La rueda del mouse los corre de costado.
  await grupo.hover()
  await win.mouse.wheel(0, 300)
  await expect.poll(() => grupo.evaluate((g) => g.scrollLeft)).toBeGreaterThan(0)
  await expect(grupo).toHaveClass(/mas-izq/)

  // El último, elegido; al volver al proyecto (el grupo se arma de nuevo) sigue a la vista.
  await win.getByRole('button', { name: 'Zeta 1' }).click()
  await expect(win.getByRole('button', { name: 'Zeta 1' })).toHaveAttribute('aria-pressed', 'true')
  await win.keyboard.press('Control+1')
  await win.locator('.tarjeta', { hasText: 'Beta' }).click()
  await expect(win.locator('.zona-principal')).toHaveAttribute('aria-label', 'Beta')
  await win.locator('.barra-proyectos .proy', { hasText: 'Gamma' }).getByRole('tab').click()
  const zeta = win.getByRole('button', { name: 'Zeta 1' })
  await expect(zeta).toHaveAttribute('aria-pressed', 'true')
  await expect
    .poll(async () => {
      const g = (await grupo.boundingBox())!
      const z = (await zeta.boundingBox())!
      return z.x >= g.x - 1 && z.x + z.width <= g.x + g.width + 1
    })
    .toBe(true)
  await win.screenshot({ path: 'test-results/t266-filtros-elegido.png' })
  await app.close()
})
