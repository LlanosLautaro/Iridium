// T-238 (frente Abrir): las versiones nuevas se arman solas sin esperar a Ejecutar. La app que se usa instalada
// (`armar · abierta`) se arma en una copia aparte con el último commit, sin esperar a la IA ni a lo que esté a medio
// cambiar; si ahí falla, ese commit va en la carpeta del proyecto, como antes. El registro dice qué espera frena un
// armado. La regla, el vigía con un Windows de mentira y la copia de verdad, con git.
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { ActualizacionProyecto } from '../src/compartido/puente'
import { type DependenciasArmados, VigiaArmados } from '../src/main/app/abrir'
import { porQueNoArma, type SituacionArmado } from '../src/main/core/abrir'
import { leerScripts } from '../src/main/core/visor/scripts'
import { ArchivoArmados, prepararCopia } from '../src/main/infra/armados'

const SCRIPTS = `# Scripts

## Abrir Alfa
La que está instalada.
**Ejecutar:** \`%IRIDIUM_PRUEBA_INSTALADA%\\Alfa\\Alfa.exe\`
**Marca:** ejecutar · escritorio

## Actualizar Alfa
Arma la versión nueva; si Alfa está abierta, entra al cerrarla.
**Ejecutar:** \`npm run actualizar\`
**Marca:** armar · abierta
`

const TOCA: SituacionArmado = {
  commit: 'b',
  armado: 'a',
  limpio: true,
  iaTrabajando: false,
  abierta: false,
  armaAbierta: true,
  prendida: true,
  fallo: null,
}

describe('cuándo toca armar en la copia', () => {
  it('en la copia no espera a la IA ni a lo que está a medio cambiar', () => {
    expect(porQueNoArma({ ...TOCA, iaTrabajando: true })).toBe('ia')
    expect(porQueNoArma({ ...TOCA, limpio: false })).toBe('a-medias')
    expect(porQueNoArma({ ...TOCA, iaTrabajando: true, limpio: false, enCopia: true })).toBeNull()
  })

  it('lo demás sigue mandando', () => {
    expect(porQueNoArma({ ...TOCA, enCopia: true, armado: 'b' })).toBe('al-dia')
    expect(porQueNoArma({ ...TOCA, enCopia: true, prendida: false })).toBe('apagada')
    expect(porQueNoArma({ ...TOCA, enCopia: true, fallo: 'b' })).toBe('ya-fallo')
  })
})

/** El vigía con Alfa: una IA trabajando y archivos a medio cambiar, y armados que terminan cuando se dice. */
async function mundo(opciones: { copia?: boolean; falla?: boolean; scripts?: string } = {}) {
  process.env.IRIDIUM_PRUEBA_INSTALADA ??= 'C:/Instaladas'
  const datos = await mkdtemp(join(tmpdir(), 'iridium-t238-'))
  const archivo = new ArchivoArmados(join(datos, 'armados.json'))
  const estado = { ia: true, limpio: false, fin: null as 'ok' | 'falla' | null, commit: 'c1' }
  const lanzados: { cwd: string }[] = []
  const registro: string[] = []
  const terminados: string[] = []
  const vivos = new Set<number>()
  let estados: Record<string, ActualizacionProyecto> = {}
  let pid = 100
  const d: DependenciasArmados = {
    proyectos: async () => ['C:/P/Alfa'],
    scripts: async () => leerScripts(opciones.scripts ?? SCRIPTS),
    git: async () => ({ commit: estado.commit, fecha: 2000, limpio: estado.limpio }),
    iaTrabajando: async () => estado.ia,
    apagados: async () => [],
    archivo,
    carpeta: () => join(datos, 'armados', 'alfa'),
    lanzar: async (_c, _comando, cwd) => {
      lanzados.push({ cwd })
      estado.fin = null
      pid += 1
      vivos.add(pid)
      return pid
    },
    ...(opciones.copia === false
      ? {}
      : {
          copia: async (_ruta: string, commit: string) => {
            if (opciones.falla) throw new Error('git no anduvo')
            return `C:/Copia/${commit}`
          },
        }),
    fin: async () => estado.fin,
    vivo: (p) => vivos.has(p),
    cortar: async () => {},
    abierta: async () => false,
    fechaExe: async () => 500,
    ahora: () => 10_000,
    excluida: null,
    alCambio: (e) => {
      estados = e
    },
    alTerminar: (_r, u) => terminados.push(`${u.resultado}${u.enCopia ? ' en copia' : ''}`),
    registrar: (t) => registro.push(t),
  }
  const vigia = new VigiaArmados(d)
  return {
    estado,
    lanzados,
    registro,
    terminados,
    archivo,
    vigia,
    mirar: async () => {
      await vigia.mirar()
      await vigia.mirar()
    },
    alfa: () => estados['C:/P/Alfa'],
  }
}

describe('el vigía arma en la copia (T-238)', () => {
  it('con la IA trabajando y cambios a medias, arma el último commit en la copia', async () => {
    const m = await mundo()
    await m.mirar()
    expect(m.lanzados).toEqual([{ cwd: 'C:/Copia/c1' }])
    expect(m.registro.some((t) => t.includes('en una copia aparte'))).toBe(true)
    m.estado.fin = 'ok'
    await m.mirar()
    expect(m.alfa()).toMatchObject({ fallo: false, ultimo: { resultado: 'ok' } })
    expect((await m.archivo.de('C:/P/Alfa')).commit).toBe('c1')
    // Un commit nuevo, con la IA todavía trabajando: arma otra vez, sin esperar.
    m.estado.commit = 'c2'
    await m.mirar()
    expect(m.lanzados.map((l) => l.cwd)).toEqual(['C:/Copia/c1', 'C:/Copia/c2'])
  })

  it('si falla en la copia, ese commit va en el proyecto cuando la IA termine; no queda en rojo', async () => {
    const m = await mundo()
    await m.mirar()
    m.estado.fin = 'falla'
    await m.mirar()
    expect(m.terminados).toEqual(['falla en copia'])
    expect(m.alfa()?.fallo).toBe(false)
    // Espera, como antes de la copia, y el registro dice por qué.
    expect(m.lanzados).toHaveLength(1)
    expect(m.registro.at(-1)).toContain('espera que no haya archivos a medio cambiar')
    m.estado.limpio = true
    await m.mirar()
    expect(m.registro.at(-1)).toContain('espera que la IA termine')
    m.estado.ia = false
    await m.mirar()
    expect(m.lanzados.map((l) => l.cwd)).toEqual(['C:/Copia/c1', 'C:/P/Alfa'])
    // Si falla también en el proyecto, ahí sí: «No se pudo actualizar».
    m.estado.fin = 'falla'
    await m.mirar()
    expect(m.alfa()?.fallo).toBe(true)
    // El commit siguiente vuelve a la copia.
    m.estado.commit = 'c2'
    m.estado.ia = true
    await m.mirar()
    expect(m.lanzados.at(-1)?.cwd).toBe('C:/Copia/c2')
  })

  it('si no se puede preparar la copia, se arma en el proyecto', async () => {
    const m = await mundo({ falla: true })
    await m.mirar()
    expect(m.lanzados).toEqual([])
    expect((await m.archivo.de('C:/P/Alfa')).ultimo).toMatchObject({ resultado: 'falla', enCopia: true })
    expect((await m.archivo.de('C:/P/Alfa')).ultimo?.motivo).toContain('git no anduvo')
    m.estado.ia = false
    m.estado.limpio = true
    await m.mirar()
    expect(m.lanzados).toEqual([{ cwd: 'C:/P/Alfa' }])
  })

  it('lo pedido a mano (Ejecutar, Actualizar ahora) se arma en el proyecto, con lo que tenga', async () => {
    const m = await mundo()
    m.estado.fin = 'ok'
    const fin = m.vigia.armarYa('C:/P/Alfa')
    await m.mirar()
    expect(m.lanzados).toEqual([{ cwd: 'C:/P/Alfa' }])
    m.estado.fin = 'ok'
    await m.mirar()
    expect(await fin).toBe('ok')
  })

  it('la app que se arma en su carpeta espera como antes, y el registro dice qué espera', async () => {
    const m = await mundo({ scripts: SCRIPTS.replace('armar · abierta', 'armar') })
    await m.mirar()
    expect(m.lanzados).toEqual([])
    expect(m.registro).toEqual([
      'Abrir: C:/P/Alfa tiene commits sin armar y espera que no haya archivos a medio cambiar',
    ])
    // Se anota una vez, no en cada mirada.
    await m.mirar()
    expect(m.registro).toHaveLength(1)
  })

  it('sin copia (las pruebas viejas), todo en el proyecto', async () => {
    const m = await mundo({ copia: false })
    m.estado.ia = false
    m.estado.limpio = true
    await m.mirar()
    expect(m.lanzados).toEqual([{ cwd: 'C:/P/Alfa' }])
  })
})

function git(cwd: string, ...args: string[]): string {
  return execFileSync('git', args, { cwd, encoding: 'utf8' }).trim()
}

describe('la copia aparte, con git de verdad', () => {
  it('tiene el último commit sin lo que está a medio cambiar, con node_modules enlazado y sin tocar el proyecto', async () => {
    const base = await mkdtemp(join(tmpdir(), 'iridium-t238-copia-'))
    const ruta = join(base, 'Alfa ñ')
    await mkdir(join(ruta, 'node_modules', 'beta'), { recursive: true })
    await writeFile(join(ruta, 'node_modules', 'beta', 'index.js'), 'beta')
    await writeFile(join(ruta, '.gitignore'), 'node_modules\ndist\n')
    await writeFile(join(ruta, 'app.txt'), 'uno')
    git(ruta, 'init', '-q')
    git(ruta, '-c', 'user.name=Prueba', '-c', 'user.email=prueba@ejemplo.com', 'add', '.')
    git(ruta, '-c', 'user.name=Prueba', '-c', 'user.email=prueba@ejemplo.com', 'commit', '-qm', 'uno')
    const c1 = git(ruta, 'rev-parse', 'HEAD')
    // La IA trabaja: un cambio a medias.
    await writeFile(join(ruta, 'app.txt'), 'a medias')
    const copia = join(base, 'armados', 'alfa', 'copia')

    const cwd = await prepararCopia(ruta, copia, c1, ruta)
    expect(cwd).toBe(copia)
    expect(await readFile(join(copia, 'app.txt'), 'utf8')).toBe('uno')
    expect(await readFile(join(copia, 'node_modules', 'beta', 'index.js'), 'utf8')).toBe('beta')
    expect(git(copia, 'rev-list', '--count', 'HEAD')).toBe('1')
    // Lo de una vez anterior (lo armado) queda para la próxima.
    await mkdir(join(copia, 'dist'))
    await writeFile(join(copia, 'dist', 'Alfa.exe'), 'armado')

    // Un commit nuevo: la copia se pone al día.
    await writeFile(join(ruta, 'app.txt'), 'dos')
    git(ruta, '-c', 'user.name=Prueba', '-c', 'user.email=prueba@ejemplo.com', 'commit', '-qam', 'dos')
    const c2 = git(ruta, 'rev-parse', 'HEAD')
    await prepararCopia(ruta, copia, c2, ruta)
    expect(await readFile(join(copia, 'app.txt'), 'utf8')).toBe('dos')
    expect(git(copia, 'rev-list', '--count', 'HEAD')).toBe('2')
    expect(existsSync(join(copia, 'dist', 'Alfa.exe'))).toBe(true)

    // El proyecto no se tocó: ni su rama, ni sus copias de git, ni lo que estaba a medias.
    expect(git(ruta, 'status', '--porcelain')).toBe('')
    expect(git(ruta, 'worktree', 'list').split('\n')).toHaveLength(1)

    // Borrar la copia rota no se lleva el node_modules del proyecto.
    await rm(join(copia, '.git'), { recursive: true, force: true })
    await prepararCopia(ruta, copia, c2, ruta)
    expect(await readFile(join(ruta, 'node_modules', 'beta', 'index.js'), 'utf8')).toBe('beta')
    expect(await readFile(join(copia, 'node_modules', 'beta', 'index.js'), 'utf8')).toBe('beta')
    await rm(base, { recursive: true, force: true })
    expect(existsSync(base)).toBe(false)
  }, 60_000)

  it('arma en una subcarpeta: la devuelve en la copia y enlaza también su node_modules', async () => {
    const base = await mkdtemp(join(tmpdir(), 'iridium-t238-sub-'))
    const ruta = join(base, 'Gamma')
    await mkdir(join(ruta, 'app', 'node_modules', 'delta'), { recursive: true })
    await writeFile(join(ruta, '.gitignore'), 'node_modules\n')
    await writeFile(join(ruta, 'app', 'main.txt'), 'gamma')
    git(ruta, 'init', '-q')
    git(ruta, '-c', 'user.name=Prueba', '-c', 'user.email=prueba@ejemplo.com', 'add', '.')
    git(ruta, '-c', 'user.name=Prueba', '-c', 'user.email=prueba@ejemplo.com', 'commit', '-qm', 'uno')
    const copia = join(base, 'copia')
    const cwd = await prepararCopia(ruta, copia, git(ruta, 'rev-parse', 'HEAD'), join(ruta, 'app'))
    expect(cwd).toBe(join(copia, 'app'))
    expect(existsSync(join(copia, 'app', 'node_modules', 'delta'))).toBe(true)
    await rm(base, { recursive: true, force: true })
  }, 60_000)
})
