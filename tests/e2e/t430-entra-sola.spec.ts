// T-430 con la app abierta: la versión lista entra sola con un programa corriendo, no corta una carpeta que se da, los
// commits que siguen llegando no la tapan, no reinicia dos veces seguidas ni encima de quien usa Iridium.
import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import type { ApiIridium } from '../../src/compartido/puente'
import { git, Mundo, vive } from './t430-ayuda'

let m: Mundo
test.beforeEach(() => {
  m = new Mundo()
})
test.afterEach(async () => {
  const como = test.info()
  if (como.status !== como.expectedStatus) await m.dejarRastro(como.outputDir)
  await m.limpiar()
})

test('con un programa de un encargo corriendo se reinicia sin preguntar; sigue vivo y se retoma con su resultado', async () => {
  test.setTimeout(180_000)
  await m.preparar()
  const { app, win } = await m.abrir()
  await m.dejar(app, 'armas')
  const armas = await m.copiaDe('E-1')
  void m.usar(app, armas, 'correr', { orden: 'node largo.cjs', con: 'pruebas' }).catch(() => '')
  await expect.poll(() => existsSync(join(armas, 'largo.pid')), { timeout: 30_000 }).toBe(true)
  const pid = Number(await readFile(join(armas, 'largo.pid'), 'utf8'))
  await expect(win.locator('.barra-proyectos .proy', { hasText: 'Alfa' })).not.toContainText('Trabajando')

  await m.versionLista('aaa1111')
  await expect.poll(() => m.seCerro(app), { timeout: 40_000 }).toBe(true)
  expect(vive(pid)).toBe(true)
  expect((await m.guardado()).programas[0]?.termino).toBeUndefined()
  expect(await m.registro()).toContain('Actualizar solo: reinicia con la versión lista')
  await m.puesta('aaa1111')

  const dos = await m.abrir()
  await expect.poll(async () => (await m.guardado()).programas[0]?.codigo, { timeout: 90_000 }).toBe(0)
  await dos.win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await dos.win.getByRole('tablist', { name: 'Con quién hablas' }).getByRole('tab', { name: 'Armas' }).click()
  // El motor falso no guarda conversaciones: sigue en una nueva, que recibe el encargo entero y cómo salió el programa.
  const linea = dos.win.getByRole('button', {
    name: 'Iridium le volvió a dar a la IA el encargo «Lo de armas»',
  })
  await expect(linea).toBeVisible({ timeout: 30_000 })
  await linea.click()
  await expect(dos.win.locator('.hilo')).toContainText('Terminó «node largo.cjs»')
  expect((await m.encargo('E-1'))?.historia.map((h) => h.que)).not.toContain('cortado')
  // Lo que contesta `correr` después de reabrir: el resultado, no «se cortó».
  expect(await m.usar(dos.app, armas, 'correr')).toContain('terminó con código 0')
  await dos.win.locator('aside.chat').screenshot({ path: 'test-results/t430-retomado.png' })
})

test('mientras se da una carpeta no se reinicia; al quedar dada, sí', async () => {
  test.setTimeout(150_000)
  await m.preparar()
  // Juntar la copia tarda: el proyecto tiene algo que git corre al juntar.
  const gancho = join(m.alfa, '.git', 'hooks')
  await mkdir(gancho, { recursive: true })
  for (const g of ['post-merge', 'pre-merge-commit'])
    await writeFile(join(gancho, g), '#!/bin/sh\ntouch "$(git rev-parse --git-dir)/juntando"\nsleep 14\n')
  const { app, win } = await m.abrir()
  await m.dejar(app, 'armas')
  const armas = await m.copiaDe('E-1')
  await mkdir(join(armas, 'src', 'armas'), { recursive: true })
  await writeFile(join(armas, 'src', 'armas', 'nuevo.txt'), 'x\n')
  git(armas, 'add', '-A')
  git(armas, 'commit', '-m', 'lo nuevo')
  await expect.poll(async () => (await m.encargo('E-1'))?.estado).toBe('trabajando')
  void m.usar(app, armas, 'turno', { accion: 'pedir' }).catch(() => '')
  await expect.poll(() => existsSync(join(m.alfa, '.git', 'juntando')), { timeout: 30_000 }).toBe(true)
  await m.versionLista('aaa1111')
  const barra = win.locator('.actualizar-it')
  await expect(barra).toContainText('que quede lista la carpeta de Alfa', { timeout: 12_000 })
  await win.locator('.estado-barra').screenshot({ path: 'test-results/t430-carpeta.png' })
  expect((await m.guardado()).turnos).toMatchObject([{ que: 'carpeta', paso: 'dando' }])

  await expect.poll(() => m.seCerro(app), { timeout: 50_000 }).toBe(true)
  // No quedó nada a medias: la tiene dada, con lo suyo junto.
  expect((await m.guardado()).turnos).toMatchObject([{ que: 'carpeta', paso: 'dado' }])
  expect(existsSync(join(m.alfa, '.git', 'MERGE_HEAD'))).toBe(false)
  expect(git(m.alfa, 'log', '--oneline')).toContain('lo nuevo')
})

test('los commits que no paran de llegar no la tapan, y por entrar no se arma otra', async () => {
  test.setTimeout(150_000)
  await m.preparar()
  const { app, win } = await m.abrir({
    IRIDIUM_FALSO_PASO_MS: '100000',
    // Un armado de mentira figura «armando» 30 segundos: los 40 minutos para entrar tienen que durar más que eso.
    IRIDIUM_ACTUALIZAR_SOLO: 'x60',
  })
  // Una IA trabaja más que el plazo: hasta entonces la versión lista no puede entrar.
  await m.escribirle(win, 'Beta')
  let n = 0
  const commit = async () => {
    await writeFile(join(m.codigo, 'cambio.txt'), String(++n))
    git(m.codigo, 'commit', '-qam', `cambio ${n}`)
  }
  await writeFile(join(m.codigo, 'cambio.txt'), '0')
  git(m.codigo, 'add', 'cambio.txt')
  await commit()
  await m.versionLista(git(m.codigo, 'rev-parse', '--short', 'HEAD'))
  await expect
    .poll(
      async () => {
        await commit()
        return m.registro()
      },
      { timeout: 80_000, intervals: [1000] },
    )
    .toContain('la versión lista esperó su plazo')
  // Mientras se prepara otra, la barra también dice qué espera la que ya está lista.
  const barra = win.locator('.actualizar-it')
  await expect(barra).toContainText('Preparando la versión nueva')
  await expect(barra).toContainText('por entrar: espera que termine la IA de Beta')
  await win.locator('.estado-barra').screenshot({ path: 'test-results/t430-preparando.png' })
  // Siguen llegando un rato más; después la IA termina y entra la que estaba lista.
  for (let i = 0; i < 6; i++) {
    await commit()
    await win.waitForTimeout(1000)
  }
  expect(m.seCerro(app)).toBe(false)
  await win.evaluate(
    (r) => (window as unknown as { iridium: ApiIridium }).iridium.detener(r),
    `${m.raiz}\\Beta`,
  )
  await expect.poll(() => m.seCerro(app), { timeout: 45_000 }).toBe(true)
  const registro = await m.registro()
  // Antes de su plazo se armaba lo nuevo; desde ahí no se armó ninguna más, aunque siguieron llegando commits.
  const [antes, despues] = registro.split('la versión lista esperó su plazo')
  expect(antes).toContain('Actualizar solo: arma')
  expect(despues).not.toContain('Actualizar solo: arma')
})

test('no reinicia dos veces seguidas: la barra dice desde cuándo puede; el enjambre de antes sigue', async () => {
  test.setTimeout(150_000)
  await m.preparar({ reinicioSolo: { cuando: Date.now(), enjambre: true } })
  const desde = Date.now()
  const { app, win } = await m.abrir()
  await m.versionLista('bbb2222')
  await expect(win.locator('.actualizar-it')).toContainText(/entra sola desde las \d+:\d\d/, {
    timeout: 12_000,
  })
  await win.locator('.estado-barra').screenshot({ path: 'test-results/t430-separada.png' })
  await expect.poll(() => m.registro(), { timeout: 30_000 }).toContain('enjambre lanzado')
  await expect.poll(() => m.seCerro(app), { timeout: 100_000 }).toBe(true)
  // Los 120 minutos, en 60 segundos.
  expect(Date.now() - desde).toBeGreaterThan(59_000)
})

test('no se reinicia encima de quien la usa; al dejar de usarla, entra', async () => {
  test.setTimeout(120_000)
  await m.preparar()
  const { app, win } = await m.abrir()
  await m.versionLista('aaa1111')
  const barra = win.locator('.actualizar-it')
  for (let i = 0; i < 60; i++) {
    await win.mouse.move(300 + (i % 20), 300)
    await win.waitForTimeout(400)
    if (i === 30) {
      await expect(barra).toContainText('que dejes de usar Iridium')
      await win.locator('.estado-barra').screenshot({ path: 'test-results/t430-usando.png' })
    }
  }
  expect(m.seCerro(app)).toBe(false)
  await expect.poll(() => m.seCerro(app), { timeout: 30_000 }).toBe(true)
})
