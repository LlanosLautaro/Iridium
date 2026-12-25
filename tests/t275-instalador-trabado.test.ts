// T-275 — El instalador escondido se quedaba esperando un cartel que nadie veía. El arreglo son dos macros que las
// plantillas de electron-builder llaman si existen: si una versión nueva les cambia el nombre, dejarían de correr sin
// avisar. Que anda de verdad lo prueba `tools/probar-instalador-trabado.ts`.
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { describe, expect, it } from 'vitest'

const raiz = join(import.meta.dirname, '..')
const leer = async (ruta: string) => (await readFile(ruta, 'utf8')).replace(/\r\n/g, '\n')
/** Sin comentarios ni renglones vacíos. */
const codigo = (nsh: string) =>
  nsh
    .split('\n')
    .filter((l) => l.trim() && !l.startsWith(';'))
    .join('\n')

describe('el cartel del instalador escondido', () => {
  it('el instalador lleva las macros y ningún cartel sin respuesta automática', async () => {
    expect(await leer(join(raiz, 'electron-builder.yml'))).toMatch(/^ {2}include: build\/instalador\.nsh$/m)
    const carteles = codigo(await leer(join(raiz, 'build', 'instalador.nsh'))).match(/^.*MessageBox.*$/gm)
    expect(carteles).toHaveLength(1)
    expect(carteles?.[0]).toContain('/SD IDOK')
  })

  it('electron-builder sigue llamando a las dos macros', async () => {
    const builder = createRequire(join(raiz, 'package.json')).resolve('electron-builder/package.json')
    const lib = createRequire(builder).resolve('app-builder-lib/package.json')
    const plantilla = await leer(join(dirname(lib), 'templates', 'nsis', 'include', 'installUtil.nsh'))
    expect(plantilla).toMatch(/!insertmacro customUnInstallCheck\n/)
    expect(plantilla).toMatch(/!insertmacro customUnInstallCheckCurrentUser\n/)
  })

  it('la receta de la biblioteca trae las mismas macros', async () => {
    const receta = await leer(
      join(raiz, 'recursos/plugins/iridium/skills/biblioteca/recetas/actualizacion-en-esta-pc.md'),
    )
    const bloque = /```nsis\n([\s\S]*?)```/.exec(receta)?.[1] ?? ''
    const propio = await leer(join(raiz, 'build', 'instalador.nsh'))
    expect(codigo(bloque)).toBe(
      codigo(propio).replaceAll('iridiumRevisarDesinstalado', 'revisarDesinstalado'),
    )
  })
})
