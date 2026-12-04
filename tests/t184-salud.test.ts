// T-184: Iridium se cerró solo con varias IA trabajando y el procesador quedó arriba del 80 %. El registro ahora dice
// si el cierre anterior no fue normal (con lo último que se vio), anota el uso alto, y la lista de proyectos y lo de
// git no se apilan cuando los cambios llegan más rápido de lo que se leen. Con carpetas temporales.
import { existsSync } from 'node:fs'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { resumirUso, sinApilar, textoCierreAnterior, textoUso, VigiaUsoAlto } from '../src/main/core/salud'
import { ARCHIVO_MARCA, MarcaDeSesion, volcadosDesde } from '../src/main/infra/salud'

describe('el uso de Iridium', () => {
  it('suma los procesos y lo pasa a % de la PC, como el Administrador de tareas', () => {
    const u = resumirUso(
      [
        { type: 'Browser', cpu: 200, memoriaKb: 200 * 1024 },
        { type: 'Tab', cpu: 40, memoriaKb: 300 * 1024 },
        { type: 'GPU', cpu: 0, memoriaKb: 100 * 1024 },
      ],
      16,
    )
    expect(u).toEqual({ cpu: 15, cpuPrincipal: 13, memoriaMb: 600, procesos: 3 })
    expect(textoUso(u, ['Alfa', 'Beta'])).toBe(
      'procesador 15 % de la PC (principal 13 %), 600 MB en 3 procesos; trabajando: Alfa, Beta',
    )
    expect(textoUso(u, [])).toContain('ninguna IA trabajando')
  })

  it('anota el uso alto al tercer minuto seguido, y después cada diez como mucho', () => {
    const v = new VigiaUsoAlto()
    const anotados: number[] = []
    const cpu = [90, 90, 10, 90, 90, 90, 90, 90, ...Array(10).fill(90)]
    cpu.forEach((c, i) => {
      if (v.medir(c, i + 1)) anotados.push(i + 1)
    })
    expect(anotados).toEqual([6, 16])
  })
})

describe('la marca de la sesión abierta', () => {
  let carpeta: string
  beforeEach(async () => {
    carpeta = await mkdtemp(join(tmpdir(), 'iridium-salud-'))
  })
  afterEach(async () => {
    await rm(carpeta, { recursive: true, force: true })
  })

  it('un cierre normal borra la marca: el próximo arranque no dice nada', async () => {
    const a = new MarcaDeSesion(carpeta, '1.8.40')
    expect((await a.abrir()).texto).toBeNull()
    await a.latir('procesador 5 %')
    await a.cerrar()
    await a.latir('tarde')
    expect(existsSync(join(carpeta, ARCHIVO_MARCA))).toBe(false)
    expect((await new MarcaDeSesion(carpeta, '1.8.41').abrir()).texto).toBeNull()
  })

  it('si Iridium se cae, el próximo arranque dice cuándo estaba vivo por última vez y qué hacía', async () => {
    let t = new Date(2026, 11, 4, 7, 41, 44).getTime()
    const a = new MarcaDeSesion(carpeta, '1.8.40', () => t)
    await a.abrir()
    t = new Date(2026, 11, 4, 8, 23, 50).getTime()
    await a.latir('procesador 85 % de la PC; trabajando: Alfa, Beta')
    // Sin cerrar: se cayó.
    const b = await new MarcaDeSesion(carpeta, '1.8.40').abrir()
    expect(b.texto).toBe(
      'El cierre anterior no fue normal: 1.8.40 abierto desde 04/12 07:41:44, vivo por última vez a las ' +
        '04/12 08:23:50 (procesador 85 % de la PC; trabajando: Alfa, Beta)',
    )
    expect(b.anterior && textoCierreAnterior(b.anterior)).toBe(b.texto)
    // La marca nueva ya es la de este arranque.
    expect(JSON.parse(await readFile(join(carpeta, ARCHIVO_MARCA), 'utf8')).ultimo).toBe('recién abierto')
  })

  it('nombra los volcados de error escritos desde que abrió', async () => {
    const { mkdir, writeFile, utimes } = await import('node:fs/promises')
    await mkdir(join(carpeta, 'reports'))
    await writeFile(join(carpeta, 'reports', 'viejo.dmp'), '')
    await writeFile(join(carpeta, 'reports', 'nuevo.dmp'), '')
    await writeFile(join(carpeta, 'reports', 'otro.txt'), '')
    const antes = new Date(2026, 0, 1)
    await utimes(join(carpeta, 'reports', 'viejo.dmp'), antes, antes)
    const v = await volcadosDesde(carpeta, new Date(2026, 5, 1).getTime())
    expect(v.map((r) => r.split(/[\\/]/).at(-1))).toEqual(['nuevo.dmp'])
  })
})

describe('las lecturas no se apilan', () => {
  it('pedida diez veces mientras corre, lee dos: la que corría y una más con lo último', async () => {
    let lecturas = 0
    let soltar: () => void = () => {}
    const leer = sinApilar(async () => {
      lecturas++
      await new Promise<void>((r) => {
        soltar = r
      })
      return lecturas
    })
    const primera = leer()
    const resto = Array.from({ length: 9 }, () => leer())
    expect(lecturas).toBe(1)
    soltar()
    expect(await primera).toBe(1)
    await new Promise((r) => setTimeout(r, 0))
    expect(lecturas).toBe(2)
    soltar()
    expect(await Promise.all(resto)).toEqual(Array(9).fill(2))
    // Ya libre, la próxima lee de nuevo.
    const otra = leer()
    soltar()
    expect(await otra).toBe(3)
  })

  it('si la lectura que corría falla, la siguiente igual corre', async () => {
    let n = 0
    const leer = sinApilar(async () => {
      n++
      await new Promise((r) => setTimeout(r, 5))
      if (n === 1) throw new Error('falló')
      return n
    })
    const a = leer()
    const b = leer()
    await expect(a).rejects.toThrow('falló')
    expect(await b).toBe(2)
  })
})
