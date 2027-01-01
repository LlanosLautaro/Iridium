// R-218, con la app abierta y el motor falso: una idea abierta se comenta en el lugar; el comentario queda en
// `trabajo.md`, el renglón dice «Comentada» y, cuando la IA responde, se lee debajo. No toca la conversación.
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

const TRABAJO = `# Trabajo

## T-1 — Un sonido cuando la IA termina
Estado: nueva · Idea: usuario · Fecha: 2026-11-07
Evaluada el 2026-11-08: chica, del Núcleo. Va sola.
Recomendación: aprobar — te avisa sin tener que mirar la ventana.

## T-2 — El Mapa como una red de pasos
Estado: nueva · Idea: IA · Fecha: 2026-11-06
Evaluada el 2026-11-08: grande, del frente Mapa.
Recomendación: rechazar — el Mapa de ahora ya muestra lo mismo.
Un paso por frente, con flechas entre ellos.

## T-3 — Dictado
Estado: nueva · Idea: usuario · Fecha: 2026-11-05
`

test.afterEach(cerrarAbiertas)

test('comentar una idea sin abrir una conversación (R-218)', async () => {
  const raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  const datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await mkdir(join(raiz, 'Alfa/docs'), { recursive: true })
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  await writeFile(
    join(raiz, 'Alfa/docs/estado.md'),
    '# Estado del proyecto\n\n## Hito actual\n7 — Construcción — en curso\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nSeguir.\n',
  )
  await writeFile(join(raiz, 'Alfa/docs/README.md'), '# Docs\n\n**Framework:** 2026-11-16\n')
  await writeFile(join(raiz, 'Alfa/docs/trabajo.md'), TRABAJO)
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  try {
    const win = await app.firstWindow()
    await win.setViewportSize({ width: 1440, height: 900 })
    await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
    await win
      .getByRole('navigation', { name: 'Secciones del proyecto' })
      .getByRole('button', { name: 'Ideas' })
      .click()
    const ideas = win.locator('[data-seccion="ideas"]')
    const fila = (t: string) => ideas.locator('.idp-item', { hasText: t })
    await fila('El Mapa').locator('.idp-abrir').click()
    const campo = ideas.getByRole('textbox', { name: 'Comentar esta idea' })
    const boton = ideas.getByRole('button', { name: 'Comentar', exact: true })
    await expect(boton).toBeDisabled()

    // Lo escrito sin mandar sigue ahí al cerrar la idea y volver.
    await campo.fill('Me gusta, pero sin flechas')
    await campo.press('Escape')
    await expect(campo).toHaveCount(0)
    await fila('El Mapa').locator('.idp-abrir').click()
    await expect(campo).toHaveValue('Me gusta, pero sin flechas')

    await campo.press('Enter')
    const lista = ideas.getByRole('region', { name: 'Comentarios' }).getByRole('listitem')
    await expect(lista).toHaveCount(1)
    await expect(lista).toContainText('Me gusta, pero sin flechas')
    await expect(campo).toHaveValue('')
    await expect(fila('El Mapa')).toContainText('Comentada')
    await expect(ideas.locator('.idp-texto-ia')).not.toContainText('Comentario el')
    const archivo = join(raiz, 'Alfa/docs/trabajo.md')
    const escrito = await readFile(archivo, 'utf8')
    expect(escrito).toMatch(
      /con flechas entre ellos\.\r?\nComentario el \d{4}-\d\d-\d\d: Me gusta, pero sin flechas/,
    )

    // La IA responde en el archivo: se ve sola, con la idea abierta.
    await writeFile(
      archivo,
      escrito.replace(/(Comentario el .*)/, '$1\nRespuesta el 2026-12-23: Va sin flechas.'),
    )
    await expect(lista).toHaveCount(2)
    await expect(lista.nth(1)).toContainText('Va sin flechas.')
    await expect(fila('El Mapa')).toContainText('Con respuesta')
    await win.screenshot({ path: 'test-results/r218-comentar.png' })

    // En una del usuario, comentar no cierra ni cambia su nota.
    await fila('Dictado').locator('.idp-abrir').click()
    await campo.fill('Con el micrófono de la PC')
    await boton.click()
    await expect(lista).toHaveCount(1)
    await expect(ideas.locator('.idp-nota')).toContainText('Dictado')
    await expect(ideas.locator('.idp-nota')).not.toContainText('micrófono')
  } finally {
    await cerrarAbiertas()
    await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
    await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  }
})
