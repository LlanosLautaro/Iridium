// FS-I1 con la app abierta y el motor falso: las marcas de la ruta en el Mapa (FS-1), Ajustes › Capacidades › Avance solo con
// sus condiciones (FS-2) y los interruptores del proyecto y del frente (FS-3), que quedan en `config.json`.
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, _electron as electron, expect, type Page, test } from '@playwright/test'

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

const GALERIA = `# Estado del módulo: Galería

**Última actualización:** 2026-11-20

## Ruta
- [x] Importar las fotos de una carpeta (chico, sola)
- [ ] Ver las fotos en una grilla (mediano, sola)
- [ ] Elegir con el usuario cómo se ordenan (chico)
- [ ] Hacer la versión grande de la grilla
`

async function abrir(): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  abiertas.push(app)
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return { app, win }
}

const config = async () => JSON.parse(await readFile(join(datos, 'config.json'), 'utf8'))

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  const archivos: Record<string, string> = {
    '.proyecto.json': ficha,
    'docs/README.md': '# Docs\n\n**Framework:** 2026-11-17\n',
    'docs/estado.md': ESTADO,
    'docs/trabajo.md': '# Trabajo\n',
    'docs/10-operacion.md': '# Operación\n',
    'docs/modulos/galeria/estado.md': GALERIA,
  }
  for (const [ruta, texto] of Object.entries(archivos)) {
    await mkdir(join(raiz, 'Alfa', ruta, '..'), { recursive: true })
    await writeFile(join(raiz, 'Alfa', ruta), texto)
  }
})

test.afterEach(async () => {
  await Promise.all(abiertas.map((a) => a.close().catch(() => {})))
  abiertas = []
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

test('Frentes muestra el tamaño y sola de lo que viene, y apaga el frente (FS-1, FS-3)', async () => {
  const { win } = await abrir()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await win
    .getByRole('navigation', { name: 'Secciones del proyecto' })
    .getByRole('button', { name: 'Frentes' })
    .click()
  const mapa = win.locator('[data-seccion="mapa"]')
  await expect(
    mapa.locator('.camino').getByText('Ver las fotos en una grilla', { exact: true }),
  ).toBeVisible()
  // Los códigos y las marcas no están en el texto; lo hecho no muestra marcas; «grande» en el texto sigue ahí.
  // Al pie de cada paso que viene (FS-7): el tamaño y «sola» con el robot.
  await expect(mapa.locator('.pie-paso')).toHaveText([/^mediano\s*sola$/, 'chico'])
  await expect(mapa.locator('.pie-paso').first().locator('.senal svg')).toHaveCount(1)
  await expect(
    mapa.locator('.camino').getByText('Hacer la versión grande de la grilla', { exact: true }),
  ).toBeVisible()

  const interruptor = mapa.getByRole('switch', { name: 'Avanza sola' })
  await expect(interruptor).toBeChecked()
  await win.screenshot({ path: 'test-results/fs1-mapa.png' })
  await interruptor.uncheck()
  await expect(mapa.getByRole('switch', { name: 'No avanza sola' })).not.toBeChecked()
  await expect
    .poll(async () => (await config()).avanceApagado?.frentes)
    .toEqual([{ ruta: join(raiz, 'Alfa'), carpeta: 'galeria' }])
})

test('Ajustes: el avance solo, apagado al principio, con sus condiciones; y el del proyecto (FS-2, FS-3)', async () => {
  const { app, win } = await abrir()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await win.keyboard.press('Control+,')
  const dialogo = win.getByRole('dialog')
  await dialogo.getByRole('button', { name: 'Capacidades', exact: true }).click()
  const interruptor = dialogo.getByRole('switch', { name: 'Avance solo' })
  const minutos = dialogo.getByLabel('Minutos sin usar Iridium')
  await expect(interruptor).not.toBeChecked()
  // Apagado, solo se ve el interruptor (R-135).
  await expect(minutos).toHaveCount(0)
  await expect(dialogo.getByRole('radiogroup', { name: 'Los proyectos nuevos empiezan' })).toHaveCount(0)

  await interruptor.check()
  await expect(minutos).toHaveValue('10')
  // Los minutos sin usar cuentan solo con «Solo cuando no uso Iridium» (En paralelo, PA-1).
  await expect(minutos).toBeDisabled()
  await dialogo.getByRole('switch', { name: 'Solo cuando no uso Iridium' }).check()
  await expect(minutos).toBeEnabled()
  await minutos.fill('5')
  await minutos.press('Enter')
  // Fuera de rango no se guarda: vuelve al anterior.
  const semana = dialogo.getByLabel('Porcentaje de la semana')
  await semana.fill('300')
  await semana.press('Enter')
  await expect(semana).toHaveValue('100')
  await dialogo.getByRole('radio', { name: 'De una hora a otra' }).check()
  await dialogo.getByRole('checkbox', { name: 'Grandes' }).uncheck()
  await expect
    .poll(async () => (await config()).avanceSolo)
    .toEqual({
      prendido: true,
      horario: { desde: '23:00', hasta: '07:00' },
      minutosSinUsar: 5,
      libre: 0,
      semana: 100,
      tamanos: ['chico', 'mediano'],
      aLaVez: 2,
      soloSinUsar: true,
      frentesEnParalelo: true,
      nuevosApagados: false,
      modelo: null,
      enjambre: 4,
    })
  await interruptor.scrollIntoViewIfNeeded()
  await win.screenshot({ path: 'test-results/fs1-ajustes.png' })

  await dialogo.getByRole('button', { name: 'Este proyecto', exact: true }).click()
  const delProyecto = dialogo.getByRole('switch', { name: 'Avance solo' })
  await expect(delProyecto).toBeChecked()
  await delProyecto.uncheck()
  await expect.poll(async () => (await config()).avanceApagado?.proyectos).toEqual([join(raiz, 'Alfa')])
  await win.screenshot({ path: 'test-results/fs1-este-proyecto.png' })
  await app.close()

  // Queda al cerrar y abrir.
  const otra = await abrir()
  await expect(otra.win.getByRole('tablist', { name: 'Proyectos abiertos' })).toContainText('Alfa')
  await otra.win.keyboard.press('Control+,')
  await otra.win.getByRole('dialog').getByRole('button', { name: 'Capacidades', exact: true }).click()
  await expect(otra.win.getByRole('switch', { name: 'Avance solo' })).toBeChecked()
  await expect(otra.win.getByLabel('Minutos sin usar Iridium')).toHaveValue('5')
})

test('Capacidades elige cómo empiezan los proyectos nuevos; los que ya están no cambian (D-220)', async () => {
  const { win } = await abrir()
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible()
  await win.keyboard.press('Control+,')
  const dialogo = win.getByRole('dialog')
  await dialogo.getByRole('button', { name: 'Capacidades', exact: true }).click()
  const nuevos = dialogo.getByRole('radiogroup', { name: 'Los proyectos nuevos empiezan' })
  // De entrada, prendidos (como hasta ahora); se ve con el avance solo prendido (R-135) y queda al apagarlo.
  const general = dialogo.getByRole('switch', { name: 'Avance solo' })
  await expect(general).not.toBeChecked()
  await expect(nuevos).toHaveCount(0)
  await general.check()
  await expect(nuevos.getByRole('radio', { name: 'prendidos' })).toBeChecked()
  await nuevos.getByRole('radio', { name: 'apagados' }).check()
  await expect.poll(async () => (await config()).avanceSolo?.nuevosApagados).toBe(true)
  await nuevos.scrollIntoViewIfNeeded()
  await win.screenshot({ path: 'test-results/fs1-nuevos-apagados.png' })
  await general.uncheck()
  await expect(nuevos).toHaveCount(0)
  await win.screenshot({ path: 'test-results/fs1-avance-apagado.png' })
  await win.keyboard.press('Escape')
  await expect(dialogo).toHaveCount(0)

  await win.getByRole('button', { name: 'Nuevo proyecto' }).click()
  const cuadro = win.getByRole('dialog', { name: 'Nuevo proyecto' })
  await cuadro.getByRole('textbox', { name: 'Nombre' }).fill('Delta')
  await cuadro.getByRole('textbox', { name: 'Nombre' }).press('Enter')
  await expect(cuadro).toHaveCount(0)
  // Delta empieza apagado; Alfa, que ya estaba, sigue prendido.
  await expect.poll(async () => (await config()).avanceApagado?.proyectos).toEqual([join(raiz, 'Delta')])
  await win.keyboard.press('Control+,')
  await dialogo.getByRole('button', { name: 'Este proyecto', exact: true }).click()
  await expect(dialogo.getByRole('switch', { name: 'Avance solo' })).not.toBeChecked()
  await win.screenshot({ path: 'test-results/fs1-nuevo-apagado.png' })
})

test('Capacidades cuenta lo que gasta cada tamaño y avisa si no coincide con lo estimado (T-122)', async () => {
  const ahora = Date.now()
  const MIN = 60_000
  // Tres medianos que gastan como uno chico, cada uno solo, sin el usuario; y un chico pisado por otro (no cuenta).
  const paso = (en: number, tamano: string, antes: number, despues: number, dura = 10) => ({
    cuando: ahora - en * MIN,
    momento: 'avance',
    resultado: 'arranco',
    proyecto: { ruta: join(raiz, 'Alfa'), nombre: 'Alfa', preguntas: [] },
    sinUsarIridium: 3600,
    paso: { frente: 'Galería', carpeta: 'galeria', texto: `Paso a ${en}`, tamano, linea: 1 },
    uso: { antes: { periodo: antes, semana: 10 }, despues: { periodo: despues, semana: 11 } },
    termino: ahora - en * MIN + dura * MIN,
    ausente: true,
    ausenteAlTerminar: true,
    // El motor falso dice plan Max (T-213): lo medido se cuenta con ese plan.
    plan: 'max',
  })
  await writeFile(
    join(datos, 'arranques.json'),
    JSON.stringify({
      version: 1,
      vistoHasta: ahora,
      programado: null,
      momentos: [
        paso(300, 'mediano', 0, 3),
        paso(240, 'mediano', 3, 7),
        paso(180, 'mediano', 7, 9),
        paso(120, 'chico', 9, 10),
        paso(115, 'chico', 10, 12),
        // Con Codex (T-227): tres medianos de hasta 15 % de su ventana, con el plan Free; no se mezclan con los de Claude.
        { ...paso(60, 'mediano', 5, 17), ia: 'codex', plan: 'codex:free' },
        { ...paso(45, 'mediano', 17, 32), ia: 'codex', plan: 'codex:free' },
        { ...paso(30, 'mediano', 32, 42), ia: 'codex', plan: 'codex:free' },
      ],
      // Lo recordado de un mes con Pro (T-213): medianos de 20 %, que con Max no cuentan.
      medidas: [1, 2, 3].map((i) => ({
        plan: 'pro',
        tamano: 'mediano',
        cuando: ahora - 40 * 24 * 60 * MIN + i,
        gasto: 20,
      })),
    }),
  )
  await writeFile(
    join(datos, 'config.json'),
    JSON.stringify({
      version: 1,
      raiz,
      avanceSolo: {
        prendido: true,
        horario: null,
        minutosSinUsar: 10,
        libre: 0,
        semana: 100,
        tamanos: ['chico', 'mediano', 'grande'],
        aLaVez: 2,
        soloSinUsar: false,
        frentesEnParalelo: true,
        nuevosApagados: false,
        modelo: null,
        enjambre: 4,
      },
      // Apagado en Alfa: que no tome nada mientras se mira.
      avanceApagado: { proyectos: [join(raiz, 'Alfa')], frentes: [] },
    }),
  )
  const { win } = await abrir()
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible()
  await win.keyboard.press('Control+,')
  const dialogo = win.getByRole('dialog')
  await dialogo.getByRole('button', { name: 'Capacidades', exact: true }).click()
  const gasto = dialogo.locator('.gasto-tamanos[data-ia="claude"]')
  await expect(gasto).toContainText(
    'con tu plan Max (los últimos 10 de cada tamaño; lo de otro plan queda guardado)',
  )
  await expect(gasto).toContainText('medianos 3 % (3 pasos)')
  // Lo medido vale desde 2 pasos (T-246, D-328): los chicos, con 2, ya cuentan.
  await expect(gasto.locator('.expl').first()).toContainText('chicos 1.5 % (2 pasos)')
  // Lo que pide libre cada tamaño (T-212, D-299): los medianos gastaron hasta 4 %, piden el mínimo, 10.
  await expect(gasto).toContainText(
    'pide que quede libre del período: chicos 10 % · medianos 10 % · grandes 70 % (sin medidas)',
  )
  await expect(gasto.getByRole('note')).toHaveText(
    /Los tamaños no coinciden con lo gastado: los medianos gastan 3 % del período, como uno chico \(se esperaba de 25 a 50 %\)\./,
  )
  // Lo de Codex, aparte (T-227): en su ventana y con su plan, sin los pasos de Claude.
  const codex = dialogo.locator('.gasto-tamanos[data-ia="codex"]')
  await expect(codex).toContainText(
    'Con Codex, lo que gasta un paso solo, con tu plan Free de Codex (los últimos 10 de cada tamaño; lo de otro plan queda guardado): medianos 12 % (3 pasos) del período de Codex',
  )
  await expect(codex).toContainText(
    'pide que quede libre del período de Codex: chicos 10 % (sin medidas) · medianos 30 % · grandes 70 % (sin medidas)',
  )
  await expect(codex.getByRole('note')).toContainText('los medianos gastan 12 % del período de Codex')
  await codex.scrollIntoViewIfNeeded()
  await win.screenshot({ path: 'test-results/t122-tamanos.png' })
})
