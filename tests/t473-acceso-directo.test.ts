// T-473: actualizar Iridium no recrea su acceso directo. El instalador de electron-builder lo vuelve a crear en el
// escritorio si falta, salvo que reciba `--updated`. Acá corre `tools/actualizar.ps1` entero en una carpeta de prueba
// (`muestras/actualizar-en-caja.ts`) con un instalador de mentira que anota con qué lo llamaron. Con instaladores de
// verdad, `tools/probar-acceso-directo.ts`.
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import {
  leerNovedades,
  novedadesDelProyecto,
  RUTA_NOVEDADES_EN_REPO,
} from '../src/main/core/novedades-framework'
import { actualizar, armarCaja, POWERSHELL } from './muestras/actualizar-en-caja'

let carpeta: string
let setup: string

beforeAll(async () => {
  carpeta = await mkdtemp(join(tmpdir(), 'iridium-t473-'))
  setup = join(carpeta, 'instalador.exe')
  // Sin consola (WindowsApplication): no se ve nada. Anota sus argumentos y deja «instalado» un Iridium.exe.
  const codigo = `
using System; using System.IO;
static class P { static void Main(string[] a) {
  string local = Environment.GetEnvironmentVariable("LOCALAPPDATA");
  File.WriteAllText(Path.Combine(local, "argumentos.txt"), string.Join(" ", a));
  string i = Path.Combine(local, "Programs", "iridium");
  Directory.CreateDirectory(i);
  File.WriteAllText(Path.Combine(i, "Iridium.exe"), "nueva");
} }`
  await writeFile(join(carpeta, 'instalador.cs'), codigo)
  execFileSync(
    POWERSHELL,
    [
      '-NoProfile',
      '-Command',
      `Add-Type -Path '${join(carpeta, 'instalador.cs')}' -OutputAssembly '${setup}' -OutputType WindowsApplication`,
    ],
    { windowsHide: true },
  )
})
afterAll(() => rm(carpeta, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }))

async function argumentos(caso: string, instalado: boolean): Promise<string> {
  const suya = join(carpeta, caso)
  const caja = await armarCaja(suya)
  if (instalado) {
    await mkdir(caja.instalada, { recursive: true })
    await writeFile(join(caja.instalada, 'Iridium.exe'), 'vieja')
  }
  const r = await actualizar(caja, suya, setup)
  expect(r.codigo, r.dijo).toBe(0)
  expect(await readFile(join(caja.instalada, 'Iridium.exe'), 'utf8')).toBe('nueva')
  return readFile(join(caja.local, 'argumentos.txt'), 'utf8')
}

describe('actualizar.ps1 con Iridium cerrado', () => {
  it('sobre un Iridium instalado, el instalador sabe que es una actualización', async () => {
    expect(await argumentos('instalado', true)).toBe('--updated /S')
  })

  it('en una instalación de cero no: el acceso directo se crea', async () => {
    expect(await argumentos('de-cero', false)).toBe('/S')
  })
})

describe('la novedad para los proyectos con Tauri', () => {
  const leToca = async (...archivos: string[]) => {
    const { novedades } = leerNovedades(await readFile(RUTA_NOVEDADES_EN_REPO, 'utf8'))
    const suya = novedades.filter((n) => n.titulo === 'Actualizar una app Tauri no recrea su acceso directo')
    expect(suya).toHaveLength(1)
    return novedadesDelProyecto(suya, null, (r) => archivos.includes(r)).length === 1
  }

  it('les toca a los que tienen Tauri, en la raíz o en una subcarpeta, y a nadie más', async () => {
    expect(await leToca('src-tauri/tauri.conf.json')).toBe(true)
    expect(await leToca('tauri.conf.json')).toBe(true)
    expect(await leToca('app/src-tauri/tauri.conf.json')).toBe(true)
    expect(await leToca('apps/desktop/src-tauri/tauri.conf.json')).toBe(true)
    expect(await leToca('package.json', 'electron-builder.yml', 'scripts/actualizar.mjs')).toBe(false)
  })
})
