// Lo común de las pruebas del plazo de una versión lista (T-430): un proyecto por encargos, el código de Iridium de
// muestra con su `release` y la app abierta con los plazos 120 veces más cortos (los 30 minutos son 15 segundos).
import { execFileSync } from 'node:child_process'
import { copyFile, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, _electron as electron, expect, type Page } from '@playwright/test'
import type { ApiIridium } from '../../src/compartido/puente'
import { armarVersion } from '../muestras/version-armada'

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
(ninguna)

## Próximo paso
Seguir.
`
const frente = (n: string) =>
  `# Estado del módulo: ${n}\n\n## Ruta\n- [ ] Lo que sigue de ${n} (chico, sola)\n`
/** Corre 45 segundos escribiendo por dónde va, deja su número de proceso y termina bien. */
const LARGO =
  "const fs = require('node:fs'); fs.writeFileSync('largo.pid', String(process.pid)); let n = 0; const r = setInterval(() => { console.log('paso ' + ++n); if (n === 45) clearInterval(r) }, 1000)"

export const git = (en: string, ...args: string[]) =>
  execFileSync('git', args, { cwd: en, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()

export const vive = (pid: number) => {
  try {
    process.kill(pid, 0)
    return true
  } catch {
    return false
  }
}

type Guardado = {
  encargos: { id: string; copia?: string; estado: string; historia: { que: string }[] }[]
  programas: { orden: string; termino?: number; codigo?: number; encargo: string }[]
  turnos: { que: string; encargo: string; paso: string }[]
}

export class Mundo {
  raiz = ''
  datos = ''
  codigo = ''
  release = ''
  private abiertas: ElectronApplication[] = []
  private readonly cerradas = new Set<ElectronApplication>()

  async preparar(config: Record<string, unknown> = {}): Promise<void> {
    this.raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
    this.datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
    this.codigo = join(this.raiz, 'Iridium')
    this.release = join(this.codigo, 'release')
    for (const nombre of ['Alfa', 'Beta', 'Iridium']) {
      const archivos: Record<string, string> = {
        '.proyecto.json': ficha,
        '.gitignore': 'largo.pid\nrelease/\n',
        'largo.cjs': LARGO,
        'docs/README.md': '# Docs\n\n**Framework:** 2099-01-01\n',
        'docs/estado.md': ESTADO,
        'docs/trabajo.md': '# Trabajo\n',
        'docs/10-operacion.md': '# Operación\n',
        'docs/modulos/armas/estado.md': frente('Armas'),
        'docs/modulos/mapa/estado.md': frente('Mapa'),
      }
      const carpeta = join(this.raiz, nombre)
      for (const [ruta, texto] of Object.entries(archivos)) {
        await mkdir(join(carpeta, ruta, '..'), { recursive: true })
        await writeFile(join(carpeta, ruta), texto)
      }
      git(carpeta, 'init', '-b', 'dev')
      git(carpeta, 'config', 'user.email', 'prueba@ejemplo.com')
      git(carpeta, 'config', 'user.name', 'Prueba')
      git(carpeta, 'add', '-A')
      git(carpeta, 'commit', '-m', 'primero')
    }
    git(this.codigo, 'branch', 'main')
    await mkdir(join(this.release, 'win-unpacked'), { recursive: true })
    await writeFile(
      join(this.datos, 'config.json'),
      JSON.stringify({
        version: 1,
        raiz: this.raiz,
        mascota: { de: 'iridium', id: 'brote' },
        porEncargos: [{ ruta: this.alfa, avance: false }],
        ...config,
      }),
    )
  }

  get alfa(): string {
    return join(this.raiz, 'Alfa')
  }

  /** Al fallar una, lo que anotó Iridium queda al lado de su captura: sin eso no se sabe qué pasó. */
  async dejarRastro(en: string): Promise<void> {
    await mkdir(en, { recursive: true })
    await writeFile(join(en, 'registro.log'), await this.registro())
    await copyFile(join(this.datos, 'encargos.json'), join(en, 'encargos.json')).catch(() => {})
  }

  async limpiar(): Promise<void> {
    await Promise.all(
      this.abiertas.filter((a) => !this.cerradas.has(a)).map((a) => this.cerrar(a).catch(() => {})),
    )
    this.abiertas = []
    // Un programa que siga corriendo tiene su carpeta tomada: se cierra por su número, nunca por su nombre.
    for (const c of [this.alfa, ...(await this.copias())]) {
      const pid = Number(await readFile(join(c, 'largo.pid'), 'utf8').catch(() => 0))
      if (pid && vive(pid)) process.kill(pid)
    }
    for (const c of [this.raiz, this.datos])
      await rm(c, { recursive: true, force: true, maxRetries: 20, retryDelay: 200 }).catch(() => {})
  }

  private async copias(): Promise<string[]> {
    const hay = await readdir(join(this.datos, 'copias'), { recursive: true }).catch(() => [])
    return hay.filter((x) => x.endsWith('largo.pid')).map((x) => join(this.datos, 'copias', x, '..'))
  }

  async abrir(extra: Record<string, string> = {}): Promise<{ app: ElectronApplication; win: Page }> {
    const env = {
      ...process.env,
      IRIDIUM_DATOS: this.datos,
      IRIDIUM_MOTOR: 'falso',
      IRIDIUM_REVISION: 'no',
      IRIDIUM_RELEASE: this.release,
      IRIDIUM_ARMAR: 'exit',
      IRIDIUM_FALSO_PERIODO: 'cerrado',
      IRIDIUM_ACTUALIZAR_SOLO: 'x120',
      ...extra,
    } as Record<string, string>
    delete env.ELECTRON_RUN_AS_NODE
    const app = await electron.launch({ args: ['.'], env })
    this.abiertas.push(app)
    app.on('close', () => this.cerradas.add(app))
    const win = await app.firstWindow()
    await win.setViewportSize({ width: 1440, height: 900 })
    // Al reabrir vuelve al proyecto que estaba abierto, sin las tarjetas de Inicio.
    const alfa = win.locator('.tarjeta, .barra-proyectos .proy', { hasText: 'Alfa' }).first()
    await expect(alfa).toBeVisible({ timeout: 30_000 })
    return { app, win }
  }

  seCerro(app: ElectronApplication): boolean {
    return this.cerradas.has(app)
  }

  async cerrar(app: ElectronApplication): Promise<void> {
    const w = app.windows()[0]
    await w
      ?.evaluate(() => void (window as unknown as { iridium: ApiIridium }).iridium.cerrarIgual())
      .catch(() => {})
    await expect.poll(() => this.seCerro(app), { timeout: 20_000 }).toBe(true)
  }

  /** Deja una versión lista, como `actualizar.ps1`: su «Iridium.exe» termina en el acto, sin que se vea nada. */
  async versionLista(commit: string, mensaje = 'T-430'): Promise<void> {
    const nueva = join(this.release, 'nueva')
    await armarVersion(join(nueva, 'win-unpacked'))
    await copyFile('C:\\Windows\\System32\\rundll32.exe', join(nueva, 'win-unpacked', 'Iridium.exe'))
    const fecha = new Date().toISOString().slice(0, 19)
    await writeFile(join(nueva, 'lista.json'), JSON.stringify({ fecha, commit, mensaje, sinGuardar: false }))
  }

  /** El ayudante, que sigue vivo después de Iridium, puso la versión. */
  async puesta(commit: string): Promise<void> {
    await expect
      .poll(() => readFile(join(this.release, 'actualizacion.log'), 'utf8').catch(() => ''), {
        timeout: 30_000,
      })
      .toContain(`Versión nueva puesta: ${commit}`)
  }

  async registro(): Promise<string> {
    const donde = join(this.datos, 'registros')
    const hay = (await readdir(donde).catch(() => [])).filter((x) => !x.startsWith('ventanita'))
    return (await Promise.all(hay.map((x) => readFile(join(donde, x), 'utf8').catch(() => '')))).join('\n')
  }

  async guardado(): Promise<Guardado> {
    return JSON.parse(await readFile(join(this.datos, 'encargos.json'), 'utf8'))
  }

  async encargo(id: string) {
    return (await this.guardado().catch(() => null))?.encargos.find((e) => e.id === id)
  }

  /** Usa una herramienta del conector como la IA de esa carpeta. */
  async usar(app: ElectronApplication, carpeta: string, name: string, args: object = {}): Promise<string> {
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
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'tools/call',
        params: { name, arguments: args },
      }),
    })
    const { result } = (await r.json()) as { result: { content: { text: string }[] } | null }
    return result?.content[0]?.text ?? ''
  }

  dejar(app: ElectronApplication, frente: string): Promise<string> {
    return this.usar(app, this.alfa, 'encargo', {
      frente,
      titulo: `Lo de ${frente}`,
      lograr: 'Que ande',
      comprobar: 'Abrirlo',
      cambia: [`src/${frente}`],
      tamano: 'chico',
    })
  }

  async copiaDe(id: string): Promise<string> {
    await expect.poll(async () => (await this.encargo(id))?.copia, { timeout: 40_000 }).toBeTruthy()
    return (await this.encargo(id))?.copia as string
  }

  /** Le escribe a la IA de un proyecto, que sigue trabajando lo que diga `IRIDIUM_FALSO_PASO_MS`. */
  async escribirle(win: Page, proyecto: string, texto = 'Algo lento'): Promise<void> {
    await win.locator('.tarjeta', { hasText: proyecto }).click()
    const campo = win.getByRole('textbox', { name: 'Mensaje para la IA' })
    await campo.fill(texto)
    await campo.press('Enter')
    await expect(win.locator('.barra-proyectos .proy', { hasText: proyecto })).toContainText('Trabajando')
  }
}
