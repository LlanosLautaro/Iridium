// PL-I23 con la app abierta y el motor falso (T-372, D-429, D-430): con una carpeta Iridium vacía aparece Biblioteca con
// lo que trae la app; la sección y el conector leen de ahí; abrir otra vez no cambia nada; y una versión nueva de la app
// pone al día lo que no se tocó, sin pisar lo cambiado ni traer de vuelta lo borrado.
import { createHash } from 'node:crypto'
import { cp, mkdir, mkdtemp, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

const SEMILLA = resolve('out/biblioteca')
let base: string
let raiz: string
let carpeta: string
let abierta: ElectronApplication | null = null

test.beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-e2e-pl23-'))
  raiz = join(base, 'PROYECTOS')
  carpeta = join(raiz, '.iridium', 'Biblioteca')
  await mkdir(join(raiz, 'Alfa'), { recursive: true })
  await mkdir(join(base, 'datos'), { recursive: true })
  await mkdir(join(base, '.claude'), { recursive: true })
  await writeFile(
    join(raiz, 'Alfa', '.proyecto.json'),
    JSON.stringify({ version: 1, estado: 'en-desarrollo' }),
  )
  await writeFile(join(base, 'datos', 'config.json'), JSON.stringify({ version: 1, raiz }))
})
test.afterEach(async () => {
  await cerrarAbiertas()
  try {
    abierta?.process().kill()
  } catch {
    // Ya estaba cerrada.
  }
  abierta = null
  await rm(base, { recursive: true, force: true, maxRetries: 5 })
})

async function abrir(extra: Record<string, string> = {}): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: join(base, 'datos'),
    IRIDIUM_CLAUDE: join(base, '.claude'),
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    // La de otro Iridium, si la prueba la corre una IA desde él: no tiene que quedar.
    IRIDIUM_CARPETA_BIBLIOTECA: 'C:/la-de-otro',
    ...extra,
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  delete env.IRIDIUM_BIBLIOTECA
  // Con IRIDIUM_ARMADA (la ruta de un `Iridium.exe` de `release/win-unpacked`), las mismas pruebas sobre la app armada.
  const armada = process.env.IRIDIUM_ARMADA
  const app = await electron.launch(armada ? { executablePath: armada, args: [], env } : { args: ['.'], env })
  abierta = app
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible({ timeout: 30_000 })
  await win.keyboard.press('Control+4')
  await expect(win.locator('.bi-fila').first()).toBeVisible()
  return { app, win }
}

/** Cada archivo con su fecha y su texto. */
async function foto(donde: string): Promise<Record<string, string>> {
  const r: Record<string, string> = {}
  for (const e of await readdir(donde, { withFileTypes: true, recursive: true })) {
    if (!e.isFile()) continue
    const ruta = join(e.parentPath, e.name)
    r[ruta.slice(donde.length + 1).replaceAll('\\', '/')] =
      `${(await stat(ruta)).mtimeMs}|${await readFile(ruta, 'utf8')}`
  }
  return r
}
const sinFecha = (f: Record<string, string>) =>
  Object.fromEntries(
    Object.entries(f)
      .filter(([r]) => !r.startsWith('.iridium/') && r !== 'biblioteca.json')
      .map(([r, t]) => [r, t.slice(t.indexOf('|') + 1)]),
  )

async function comoLaIa(
  app: ElectronApplication,
  name: string,
  args: Record<string, unknown>,
  proyecto = 'Alfa',
) {
  const c = await app.evaluate(
    (_e, r) =>
      (globalThis as { conexionIridium?: (r: string) => unknown }).conexionIridium?.(r) as {
        url: string
        llave: string
      },
    join(raiz, proyecto),
  )
  const r = await fetch(c.url, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json, text/event-stream',
      authorization: `Bearer ${c.llave}`,
    },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }),
  })
  return ((await r.json()) as { result: { content: { text: string }[] } }).result.content[0]?.text ?? ''
}

test('aparece la carpeta, se lee de ahí, y abrir otra vez no cambia nada', async () => {
  const { app, win } = await abrir()
  expect((await readdir(join(raiz, '.iridium'))).sort()).toEqual(['Biblioteca', 'Ideas', 'Skills'])
  const primera = await foto(carpeta)
  const semilla = sinFecha(await foto(SEMILLA))
  expect(sinFecha(primera)).toEqual(semilla)
  expect(Object.keys(semilla).filter((r) => r.endsWith('.py')).length).toBeGreaterThan(0)
  const entradas = Object.keys(semilla).filter((r) => r.endsWith('.md'))
  await expect(win.locator('.bi-fila')).toHaveCount(entradas.length)
  await win.screenshot({ path: 'test-results/pl23-biblioteca.png' })
  expect(await app.evaluate(() => process.env.IRIDIUM_CARPETA_BIBLIOTECA)).toBe(carpeta)
  await app.close()

  const otra = await abrir()
  expect(await foto(carpeta)).toEqual(primera)
  // Lo que se cambia en la carpeta lo leen el conector y la sección, y queda guardado como hecho a mano.
  const ruta = 'recetas/pruebas-sin-ventanas.md'
  const texto = (await readFile(join(carpeta, ruta), 'utf8')).replace(/^# .*/, '# Zarzuela de prueba')
  await writeFile(join(carpeta, ruta), texto)
  expect(await comoLaIa(otra.app, 'biblioteca_buscar', { texto: 'zarzuela' })).toContain(ruta)
  expect(await comoLaIa(otra.app, 'biblioteca_leer', { entrada: ruta })).toBe(texto)
  await expect
    .poll(() => readFile(join(carpeta, '.iridium', 'cambios.jsonl'), 'utf8'))
    .toContain('"de":"a-mano"')
  await otra.app.close()
})

test('una versión nueva de la app pone al día lo que no se tocó y no pisa lo demás', async () => {
  await (await abrir()).app.close()
  const mio = 'juegos/mapas.md'
  const alDia = 'juegos/mundos.md'
  const borrada = 'juegos/motor.md'
  await writeFile(join(carpeta, mio), '# Mis mapas\n')
  await rm(join(carpeta, borrada))

  const nueva = join(base, 'semilla')
  await cp(SEMILLA, nueva, { recursive: true })
  const ficha = JSON.parse(await readFile(join(nueva, 'biblioteca.json'), 'utf8'))
  const cambiar = async (ruta: string, texto: string) => {
    await writeFile(join(nueva, ruta), texto)
    ficha.archivos[ruta] = createHash('sha256').update(texto).digest('hex').slice(0, 32)
  }
  const antes = await readFile(join(carpeta, alDia), 'utf8')
  for (const r of [mio, alDia, borrada]) await cambiar(r, `${await readFile(join(nueva, r), 'utf8')}\nDos.\n`)
  await cambiar('juegos/recien-llegada.md', '# Recién llegada\n')
  ficha.publicada = new Date(Date.now() + 1000).toISOString()
  await writeFile(join(nueva, 'biblioteca.json'), JSON.stringify(ficha))

  const { app, win } = await abrir({ IRIDIUM_SEMILLA: nueva })
  expect(await readFile(join(carpeta, mio), 'utf8')).toBe('# Mis mapas\n')
  expect(await readFile(join(carpeta, '.iridium', 'nuevas', mio), 'utf8')).toMatch(/Dos\.\n$/)
  expect(await readFile(join(carpeta, alDia), 'utf8')).toBe(`${antes}\nDos.\n`)
  const versiones = join(carpeta, '.iridium', 'versiones', alDia)
  expect(
    await Promise.all((await readdir(versiones)).map((v) => readFile(join(versiones, v), 'utf8'))),
  ).toContain(antes)
  await expect(stat(join(carpeta, borrada))).rejects.toThrow()
  await expect(win.locator('.bi-fila', { hasText: 'Recién llegada' })).toBeVisible()
  await expect(win.locator('.bi-fila', { hasText: 'Mis mapas' })).toBeVisible()
  await win.screenshot({ path: 'test-results/pl23-al-dia.png' })
  await app.close()
})

// E-83 (T-372, T-362): lo que guarda una IA, con la app de verdad y otro Iridium abierto sobre la misma carpeta.
test('una IA suma una entrada desde un proyecto y otro la encuentra; dos Iridium a la vez no se pisan', async () => {
  await mkdir(join(raiz, 'Beta Azul'), { recursive: true })
  const uno = await abrir()
  const ruta = 'desarrollo/zarzuela.md'
  const texto = (linea: string) =>
    [
      '# Zarzuela de prueba',
      '',
      '**Resumen:** una entrada de prueba. Todos.',
      '**Clase:** guía',
      '**Para:** todos',
      '**Se aplica:** nunca.',
      '**Fuente:** propia (D-1)',
      '**Revisada:** 2026-12-28',
      '',
      linea,
      '',
      '## Dónde buscar más',
      '- Algo: https://ejemplo.com',
      '',
    ].join('\n')
  const porque = 'de prueba'
  const mala = await comoLaIa(uno.app, 'biblioteca_guardar', {
    entrada: ruta,
    texto: texto('Salió de Beta Azul.'),
    porque,
  })
  expect(mala).toContain('el nombre de un proyecto, en la línea 10')
  expect(
    await comoLaIa(uno.app, 'biblioteca_guardar', { entrada: ruta, texto: texto('Ronda.'), porque }),
  ).toContain(`Entró \`${ruta}\``)
  expect(await comoLaIa(uno.app, 'biblioteca_buscar', { texto: 'zarzuela' }, 'Beta Azul')).toContain(ruta)
  // La sección lee la carpeta al entrar.
  await uno.win.keyboard.press('Control+1')
  await uno.win.keyboard.press('Control+4')
  await expect(uno.win.locator('.bi-fila', { hasText: 'Zarzuela de prueba' })).toBeVisible()

  await cp(join(base, 'datos', 'config.json'), join(base, 'datos-2', 'config.json'))
  const dos = await abrir({ IRIDIUM_DATOS: join(base, 'datos-2') })
  try {
    expect(await comoLaIa(dos.app, 'biblioteca_leer', { entrada: ruta })).toBe(texto('Ronda.'))
    let huella = createHash('sha256').update(texto('Ronda.')).digest('hex').slice(0, 32)
    for (let i = 0; i < 8; i++) {
      const textos = [texto(`Ronda ${i}, uno.`), texto(`Ronda ${i}, dos.`)]
      const r = await Promise.all(
        [uno, dos].map((x, n) =>
          comoLaIa(x.app, 'biblioteca_guardar', { entrada: ruta, texto: textos[n], huella, porque }),
        ),
      )
      const gano = r.findIndex((t) => t.startsWith('Se corrigió'))
      expect(r[1 - gano], JSON.stringify(r)).toContain('cambió desde que la leíste')
      expect(await readFile(join(carpeta, ruta), 'utf8')).toBe(textos[gano])
      huella = createHash('sha256')
        .update(textos[gano] ?? '')
        .digest('hex')
        .slice(0, 32)
    }
    const cambios = (await readFile(join(carpeta, '.iridium', 'cambios.jsonl'), 'utf8'))
      .trim()
      .split('\n')
      .map((l) => JSON.parse(l) as { entrada: string; de: string; proyecto?: string; porque?: string })
      .filter((c) => c.entrada === ruta)
    expect(cambios).toHaveLength(9)
    for (const c of cambios) expect(c).toMatchObject({ de: 'ia', proyecto: 'Alfa', porque })
  } finally {
    await Promise.all([uno.app.close(), dos.app.close()])
  }
})
