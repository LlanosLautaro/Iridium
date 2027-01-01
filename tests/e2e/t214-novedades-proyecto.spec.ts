// Novedades de un proyecto (frente Novedades, T-214, Q-428) con la app abierta: lo mismo que el cartel «Mientras no
// estabas», de ese proyecto, ancho y persistente. Lo que avanzó sola la IA (con lo que dejó) y la app que se armó sola;
// con el punto del acento mientras el cartel lo muestra y no se miró; después de mirar y de tocar Listo, sigue ahí.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

let raiz: string
let datos: string

const HORA = 3_600_000

async function abrir(enElInicio = true) {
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
  if (enElInicio) await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible()
  return { app, win }
}

const botonNovedades = (win: Page) => win.locator('.actividad').getByRole('button', { name: /^Novedades/ })

async function proyecto(nombre: string): Promise<string> {
  const docs = join(raiz, nombre, 'docs')
  await mkdir(docs, { recursive: true })
  await writeFile(
    join(docs, 'estado.md'),
    '# Estado\n\n## Preguntas abiertas\n- **Q-1 — ¿Va?**\n  Tipo: decisión\n  Opciones: A) Sí · B) No\n\n## Próximo paso\nSeguir.\n',
  )
  return join(raiz, nombre)
}

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
})

test.afterEach(async () => {
  await cerrarAbiertas()
  for (const c of [raiz, datos])
    await rm(c, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

test('Novedades muestra lo del cartel «Mientras no estabas» de ese proyecto y se queda', async () => {
  const alfa = await proyecto('Alfa')
  const beta = await proyecto('Beta')
  const ahora = Date.now()
  const paso = (cuando: number, ruta: string, nombre: string, frente: string, texto: string) => ({
    cuando,
    momento: 'avance',
    resultado: 'arranco',
    proyecto: { ruta, nombre, preguntas: [] },
    paso: { frente, carpeta: `docs/modulos/${frente.toLowerCase()}`, texto, tamano: 'mediano', linea: 10 },
    sinUsarIridium: 3600,
    ausente: true,
  })
  const conPregunta = ahora - 2 * HORA
  await writeFile(
    join(datos, 'arranques.json'),
    JSON.stringify({
      version: 1,
      vistoHasta: null,
      programado: null,
      momentos: [
        paso(ahora - 3 * HORA, alfa, 'Alfa', 'Demo', 'Las maquetas de la demo'),
        paso(conPregunta, alfa, 'Alfa', 'Tienda', 'Cómo se publica una app'),
        paso(ahora - 90 * 60_000, beta, 'Beta', 'Mapa', 'Lo de Beta'),
      ],
      armados: [{ cuando: ahora - HORA, ruta: alfa, nombre: 'Alfa', resultado: 'ok' }],
    }),
  )
  await writeFile(
    join(datos, 'sesiones.json'),
    JSON.stringify({
      version: 1,
      conversaciones: {
        'conv-tienda': {
          ruta: alfa,
          empezadaEn: 'iridium',
          ultimoUso: conPregunta + 60_000,
          detenida: false,
          ultimoEstado: 'terminada',
          preguntas: ['Q-1'],
          arranque: conPregunta,
          motivo: 'avance',
        },
      },
    }),
  )

  let { app, win } = await abrir()
  // El cartel está, con lo de los dos proyectos.
  const cartel = win.getByRole('status', { name: 'Lo que hizo Iridium mientras no estabas' })
  await expect(cartel).toBeVisible()

  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  // Tres de Alfa sin ver (dos pasos y el armado); lo de Beta no.
  await expect(botonNovedades(win)).toHaveAttribute('aria-label', 'Novedades, 3 sin ver')
  await expect(botonNovedades(win).locator('.punto.acento')).toBeVisible()
  await botonNovedades(win).click()
  const seccion = win.locator('.seccion-vista[data-seccion="novedades"]')
  await expect(seccion.locator('.cabecera h1')).toHaveText('Novedades3 sin ver')
  const filas = seccion.locator('.novedad')
  await expect(filas).toHaveCount(3)
  await expect(seccion.locator('.novedad.sin-ver')).toHaveCount(3)
  await expect(seccion).not.toContainText('Lo de Beta')
  // Del más nuevo al más viejo: el armado, el paso que dejó una pregunta y el primero.
  await expect(filas.nth(0)).toContainText('La app se actualizó')
  await expect(filas.nth(1)).toContainText('Tienda')
  await expect(filas.nth(1)).toContainText('Cómo se publica una app')
  await expect(filas.nth(1)).toContainText('dejó 1 pregunta')
  await expect(filas.nth(2)).toContainText('Las maquetas de la demo')
  await expect(seccion.locator('.bloque-titulo').first()).toHaveText('Hoy')
  // Mientras se mira, el punto de la barra se va.
  await expect(botonNovedades(win).locator('.punto')).toHaveCount(0)
  await win.screenshot({ path: 'test-results/t214-novedades.png' })
  await filas.nth(1).getByRole('button', { name: 'Ver en la Bandeja' }).click()
  await expect(win.locator('.seccion-vista[data-seccion="pendientes"]')).toBeVisible()
  // El punto no vuelve: ya se miró.
  await expect(botonNovedades(win)).toHaveAttribute('aria-label', 'Novedades')

  // Listo en el cartel: se va del cartel, pero Novedades lo sigue mostrando.
  await cartel.getByRole('button', { name: 'Listo' }).click()
  await expect(cartel).toHaveCount(0)
  await app.close()
  ;({ app, win } = await abrir(false))
  await botonNovedades(win).click()
  await expect(win.locator('.seccion-vista[data-seccion="novedades"] .novedad')).toHaveCount(3)
  await expect(win.locator('.seccion-vista[data-seccion="novedades"] .novedad.sin-ver')).toHaveCount(0)
  await app.close()
})

test('sin nada en la semana, la sección está y lo dice', async () => {
  await proyecto('Alfa')
  const { app, win } = await abrir()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await expect(botonNovedades(win)).toHaveAttribute('aria-label', 'Novedades')
  await botonNovedades(win).click()
  await expect(win.locator('.seccion-vista[data-seccion="novedades"]')).toContainText(
    'En los últimos 7 días la IA no avanzó sola en este proyecto',
  )
  await app.close()
})
