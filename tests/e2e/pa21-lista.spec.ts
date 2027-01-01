// PA-I21, primera parte, con la app abierta y el motor falso (T-339, E-101): la IA de un proyecto por encargos pide la lista
// de lo que se podría repartir. Sale de los documentos de verdad y no abre nada.
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import type { ApiIridium } from '../../src/compartido/puente'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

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
| Armas (\`modulos/armas/estado.md\`) | sección | 7. Construcción | en curso |
| Mapa (\`modulos/mapa/estado.md\`) | sección | 7. Construcción | en curso |

## Preguntas abiertas
- **Q-4 — ¿Qué arma va primero?**
  Tipo: decisión · Frente: Armas
  Opciones: A) Una · B) Otra
- **Q-9 — ¿De noche o de día?**
  Tipo: decisión · Frente: Mapa
  Opciones: A) Noche · B) Día

## Próximo paso
Seguir.
`
const frente = (n: string, mas = '') =>
  `# Estado del módulo: ${n}\n\n## Ruta\n- [ ] Lo que sigue de ${n} (chico, sola)\n${mas}`
const COMENTARIO = '# R-3 — Más grande\n\n**Estado:** abierto\n\n## Comentario\nMás grande\n'
// Entero: con un ajuste a medias, Iridium lo toma como apagado y la prueba no diría nada.
const avance = {
  prendido: true,
  horario: null,
  minutosSinUsar: 10,
  libre: 0,
  semana: 100,
  tamanos: ['chico', 'mediano', 'grande'],
  // Estas pruebas son las del avance solo de antes de En paralelo: uno a la vez y solo sin usar Iridium (D-229 › 2).
  aLaVez: 1,
  soloSinUsar: true,
}
const git = (en: string, ...args: string[]) =>
  execFileSync('git', args, { cwd: en, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()

async function abrir(pasoMs = '2000'): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_FALSO_PERIODO: 'cerrado',
    // Las IA de mentira siguen trabajando mientras la prueba usa sus herramientas.
    IRIDIUM_FALSO_PASO_MS: pasoMs,
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  abiertas.push(app)
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return { app, win }
}

/** Le habla al conector como la IA de esa carpeta. */
async function conector(app: ElectronApplication, carpeta: string, method: string, params: object) {
  const c = await app.evaluate(
    (_e, r) =>
      (globalThis as { conexionIridium?: (r: string) => unknown }).conexionIridium?.(r) as {
        url: string
        llave: string
      },
    carpeta,
  )
  const r = await fetch(c.url, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json, text/event-stream',
      authorization: `Bearer ${c.llave}`,
    },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  })
  return ((await r.json()) as { result: unknown }).result
}
async function usar(app: ElectronApplication, carpeta: string, name: string, args: object = {}) {
  const r = (await conector(app, carpeta, 'tools/call', { name, arguments: args })) as {
    content: { text: string }[]
  } | null
  return r?.content[0]?.text ?? ''
}
test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  for (const nombre of ['Alfa']) {
    const archivos: Record<string, string> = {
      '.proyecto.json': ficha,
      'docs/README.md': '# Docs\n\n**Framework:** 2099-01-01\n',
      'docs/estado.md': ESTADO,
      'docs/trabajo.md': '# Trabajo\n',
      'docs/10-operacion.md': '# Operación\n',
      'docs/modulos/armas/estado.md': frente('Armas', '- [ ] El segundo cargador (chico, sola)\n'),
      'docs/modulos/mapa/estado.md': frente('Mapa', '- [ ] La luz (Q-9, mediano, sola)\n'),
      'docs/respuestas/Q-4.md': '# Q-4 — ¿Qué arma va primero?\n\n**Respuesta:** A\n',
      'docs/revision/R-3.md': COMENTARIO,
    }
    for (const [ruta, texto] of Object.entries(archivos)) {
      await mkdir(join(raiz, nombre, ruta, '..'), { recursive: true })
      await writeFile(join(raiz, nombre, ruta), texto)
    }
  }
  const alfa = join(raiz, 'Alfa')
  git(alfa, 'init', '-b', 'dev')
  git(alfa, 'config', 'user.email', 'prueba@ejemplo.com')
  git(alfa, 'config', 'user.name', 'Prueba')
  git(alfa, 'add', '-A')
  git(alfa, 'commit', '-m', 'primero')
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz, avanceSolo: avance }))
})

test.afterEach(async () => {
  await cerrarAbiertas()
  await Promise.all(abiertas.map((a) => a.close().catch(() => {})))
  abiertas = []
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

const lista = (app: ElectronApplication, alfa: string) => usar(app, alfa, 'frentes_ver', { repartir: true })

test('la lista sale de los documentos, sigue lo que pasa y no reparte nada', async () => {
  const { app, win } = await abrir()
  const alfa = join(raiz, 'Alfa')
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible()
  // Sin trabajar por encargos, esa herramienta no está.
  expect(await usar(app, alfa, 'frentes_ver', { repartir: true })).not.toContain('podría repartir')
  expect(
    await win.evaluate(
      (r) => (window as unknown as { iridium: ApiIridium }).iridium.ponerPorEncargos(r, true),
      alfa,
    ),
  ).toMatchObject({ tipo: 'ok' })

  const l = await lista(app, alfa)
  expect(l).not.toContain('apagado en Ajustes')
  expect(l).toContain('1. «Tu respuesta a Q-4» (Armas, chico; de docs/respuestas/Q-4.md)')
  expect(l).toContain('2. «Tu comentario R-3: Más grande» (sin frente, chico; de docs/revision/R-3.md)')
  expect(l).toContain('«Lo que sigue de Armas» (Armas, chico; de docs/modulos/armas/estado.md, línea 4)')
  expect(l).toMatch(
    /«El segundo cargador» .*: va después de «Lo que sigue de Armas», que todavía no está hecho\./,
  )
  expect(l).toMatch(/«La luz» .*: espera tu respuesta a Q-9\./)

  // No se abrió ninguna IA, ninguna copia ni ningún encargo.
  expect(await usar(app, alfa, 'frentes_ver')).toContain('No hay encargos abiertos.')
  expect(git(alfa, 'worktree', 'list').split('\n')).toHaveLength(1)

  // El comentario se cierra: sale solo.
  await writeFile(join(alfa, 'docs/revision/R-3.md'), COMENTARIO.replace('abierto', 'cerrado'))
  await expect.poll(() => lista(app, alfa)).not.toContain('R-3')
  // Y la respuesta, al sacar su pregunta.
  const estado = await readFile(join(alfa, 'docs/estado.md'), 'utf8')
  await writeFile(join(alfa, 'docs/estado.md'), estado.replace(/- \*\*Q-4[\s\S]*?(?=- \*\*Q-9)/, ''))
  await expect.poll(() => lista(app, alfa)).not.toContain('Q-4')
})
