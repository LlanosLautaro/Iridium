// T-441 con la app abierta, el motor falso y programas de verdad: el Director detiene la cola, pide la versión lista,
// Iridium se reinicia y la cola sigue sola en el mismo orden; y si la versión no entra, se suelta y lo dice.
import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { type ElectronApplication, expect, test } from '@playwright/test'
import type { ApiIridium } from '../../src/compartido/puente'
import { Mundo, vive } from './t430-ayuda'

let m: Mundo
test.beforeEach(() => {
  m = new Mundo()
})
test.afterEach(async () => {
  const como = test.info()
  if (como.status !== como.expectedStatus) await m.dejarRastro(como.outputDir)
  await m.limpiar()
})

/** Lo que ve el Director, guardado para la evidencia. */
async function ver(app: ElectronApplication, nombre: string): Promise<string> {
  const texto = await m.usar(app, m.alfa, 'frentes_ver')
  await mkdir('test-results', { recursive: true })
  await writeFile(join('test-results', `t441-${nombre}.txt`), texto)
  return texto
}

test('detenida: termina lo que corre y nadie más empieza; con la versión lista se reinicia y sigue sola', async () => {
  test.setTimeout(240_000)
  // Recién se reinició solo: la de siempre esperaría un minuto (las dos horas); la pedida, no.
  await m.preparar({ reinicioSolo: { cuando: Date.now(), enjambre: false } })
  const { app } = await m.abrir()
  await m.dejar(app, 'armas')
  await m.dejar(app, 'mapa')
  const [armas, mapa] = [await m.copiaDe('E-1'), await m.copiaDe('E-2')]
  void m.usar(app, armas, 'correr', { orden: 'node largo.cjs', con: 'pruebas' }).catch(() => '')
  await expect.poll(() => existsSync(join(armas, 'largo.pid')), { timeout: 30_000 }).toBe(true)
  const pid = Number(await readFile(join(armas, 'largo.pid'), 'utf8'))
  void m.usar(app, mapa, 'correr', { orden: 'node -e 0', con: 'pruebas' }).catch(() => '')
  await expect
    .poll(() => ver(app, 'en-la-fila'), { timeout: 30_000 })
    .toContain('en la fila, 1.º para las pruebas')

  expect(await m.usar(app, m.alfa, 'cola', { accion: 'detener', por: 'entra la versión nueva' })).toContain(
    'node largo.cjs',
  )
  expect(await m.usar(app, m.alfa, 'cola', { accion: 'version' })).toContain('No se detuvo nada')
  expect(await ver(app, 'detenida')).toContain('Falta que termine: «node largo.cjs», de E-1')

  await m.versionLista('aaa1111')
  await expect
    .poll(async () => m.seCerro(app) || m.usar(app, m.alfa, 'cola', { accion: 'version' }), {
      timeout: 30_000,
    })
    .toContain('La cola está detenida en todos los proyectos')
  await expect.poll(() => m.seCerro(app), { timeout: 40_000 }).toBe(true)
  expect(vive(pid)).toBe(true)
  const cerrada = await m.guardado()
  expect(cerrada.programas.map((p) => p.orden)).toEqual(['node largo.cjs'])
  await m.puesta('aaa1111')

  const dos = await m.abrir()
  await expect
    .poll(async () => (await m.guardado()).programas.map((p) => [p.encargo, p.codigo]), { timeout: 120_000 })
    .toEqual([
      ['E-1', 0],
      ['E-2', 0],
    ])
  await expect.poll(() => m.registro(), { timeout: 20_000 }).toContain('entró la versión pedida')
  expect(await ver(dos.app, 'despues')).not.toContain('Pediste poner la versión')
})

test('si no llega a entrar, se suelta, avisa y la cola sigue', async () => {
  test.setTimeout(150_000)
  await m.preparar()
  const { app, win } = await m.abrir({ IRIDIUM_FALSO_PASO_MS: '60000' })
  await m.escribirle(win, 'Beta')
  await m.versionLista('aaa1111')
  await expect
    .poll(() => m.usar(app, m.alfa, 'cola', { accion: 'version' }), { timeout: 30_000 })
    .toContain('La cola está detenida en todos los proyectos')
  expect(await m.dejar(app, 'armas')).toContain('Espera')
  const texto = await ver(app, 'espera-version')
  expect(texto).toContain('Pediste poner la versión nueva de Iridium')
  expect(texto).toContain('la IA de Beta')
  expect((await m.encargo('E-1'))?.estado).toBe('cola')

  // Los 40 minutos, en 20 segundos.
  await expect.poll(() => m.registro(), { timeout: 60_000 }).toContain('la versión pedida no entró')
  await m.copiaDe('E-1')
  expect(m.seCerro(app)).toBe(false)
  expect(await ver(app, 'no-entro')).not.toContain('Pediste poner la versión')
  await win.evaluate(
    (r) => (window as unknown as { iridium: ApiIridium }).iridium.detener(r),
    `${m.raiz}\\Beta`,
  )
})
