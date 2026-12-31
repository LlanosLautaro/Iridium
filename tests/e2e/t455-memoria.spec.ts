// T-455 con la app abierta y el motor falso: el registro dice la memoria del proceso principal cuando sube, con lo que
// había en marcha, y sigue diciendo bien las preguntas de los frentes en paralelo.
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, _electron as electron, expect, test } from '@playwright/test'
import type { ApiIridium } from '../../src/compartido/puente'

let raiz: string
let datos: string
let app: ElectronApplication | null = null

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  const alfa = join(raiz, 'Alfa')
  const archivos: Record<string, string> = {
    '.proyecto.json': JSON.stringify({
      version: 1,
      descripcion: 'Un proyecto',
      estado: 'en-desarrollo',
      etiquetas: [],
      icono: null,
      archivado: false,
      reemplazadoPor: null,
    }),
    'docs/README.md': '# Docs\n\n**Framework:** 2099-01-01\n',
    'docs/estado.md':
      '# Estado del proyecto\n\n## Hito actual\n10 — Operación — en curso\n\n## Módulos\n| Frente | Tipo | Paso | Estado |\n|---|---|---|---|\n| Armas (`modulos/armas/estado.md`) | sección | 7. Construcción | en curso |\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nSeguir.\n',
    'docs/trabajo.md': '# Trabajo\n',
    'docs/modulos/armas/estado.md':
      '# Estado del módulo: Armas\n\n**Toca:** `src/armas/`\n\n## Ruta\n- [ ] Lo que sigue (chico)\n\n## Preguntas abiertas\n- **Q-1 — ¿Va la espada?**\n  Tipo: consulta\n',
  }
  for (const [ruta, texto] of Object.entries(archivos)) {
    await mkdir(join(alfa, ruta, '..'), { recursive: true })
    await writeFile(join(alfa, ruta), texto)
  }
  const git = (...a: string[]) =>
    execFileSync('git', ['-c', 'user.name=a', '-c', 'user.email=a@a', ...a], { cwd: alfa, stdio: 'ignore' })
  git('init', '-q', '-b', 'dev')
  git('add', '-A')
  git('commit', '-qm', 'primero')
})

test.afterEach(async () => {
  await app
    ?.firstWindow()
    .then((v) => v.evaluate(() => void (window as unknown as { iridium: ApiIridium }).iridium.cerrarIgual()))
    .catch(() => {})
  await app?.close().catch(() => {})
  app = null
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

const registro = async () => {
  const carpeta = join(datos, 'registros')
  const nombres = (await readdir(carpeta).catch(() => [])).filter((n) => n.endsWith('.log'))
  return (await Promise.all(nombres.map((n) => readFile(join(carpeta, n), 'utf8')))).join('\n')
}

test('la memoria que sube queda en el registro, con lo que había en marcha y qué IA trabajaba', async () => {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_MEMORIA_ALTA_MB: '150',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  app = await electron.launch({ args: ['.'], env })
  const win = await app.firstWindow()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  const r = await win.evaluate(
    (ruta) => (window as unknown as { iridium: ApiIridium }).iridium.empezarParalelo(ruta, 'armas'),
    join(raiz, 'Alfa'),
  )
  expect(r.tipo).toBe('ok')
  expect(await registro()).not.toContain('Memoria alta')

  // Textos grandes que se quedan, como los que cerraban Iridium (de menos de 1 MB: los mayores, Node los deja afuera).
  await app.evaluate(() => {
    const g = globalThis as unknown as { __t455?: string[] }
    g.__t455 = Array.from({ length: 280 }, (_, n) => Buffer.alloc(900_000, 97 + (n % 20)).toString('utf8'))
  })
  await expect
    .poll(registro, { timeout: 15_000 })
    .toMatch(
      /Memoria alta: JavaScript \d+ MB \(objetos grandes 2[4-9]\d\), fuera de JavaScript \d+ MB, proceso principal entero \d+ MB; en marcha: .+; (trabajando: armas|ninguna IA trabajando)/,
    )

  await app.evaluate(() => {
    delete (globalThis as unknown as { __t455?: string[] }).__t455
    process.getBuiltinModule('node:v8').setFlagsFromString('--expose-gc')
    process.getBuiltinModule('node:vm').runInNewContext('gc')()
  })
  await expect
    .poll(registro, { timeout: 15_000 })
    .toMatch(/La memoria bajó \(llegó a [23]\d\d MB\): JavaScript \d+ MB/)
  expect((await registro()).match(/Memoria alta/g)).toHaveLength(1)
})
