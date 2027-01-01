// T-408: una corrida colgada se corta sola. Las reglas, con horas inventadas, y en Windows programas de verdad: uno que
// deja un hijo gastando procesador y con el padre del medio muerto, y uno lento que escribe en su propio archivo.
import { type ChildProcess, spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Programa } from '../src/main/core/encargos'
import { esDeEncargos, leerDeEncargos, mensajeDeAvisos } from '../src/main/core/encargos-textos'
import { alBuscar, alMirar, comoAnda, PLAZOS, type Vigilado } from '../src/main/core/programas'
import {
  cerrarPrograma,
  finalDe,
  lanzarPrograma,
  mirarPrograma,
  procesos,
  salidaTocada,
  ultimoArchivo,
} from '../src/main/infra/programas'

vi.setConfig({ testTimeout: 90_000, hookTimeout: 60_000 })
const MIN = 60_000

type Corre = Parameters<typeof comoAnda>[1]
const PRUEBAS: Corre = { nacio: 0, turno: 'pruebas' }

/** Mira cada minuto. `que`: lo que hizo en ese minuto. */
function pasan(
  minutos: number,
  que: (min: number) => { salida?: boolean; archivo?: boolean; bytes?: number; nace?: boolean },
  p: Corre = PRUEBAS,
  desde: { v: Vigilado | null; min: number } = { v: null, min: 0 },
) {
  let v = desde.v
  let [tamano, bytes, cuando, nacio] = [v?.salida ?? 0, v?.escribio.get(5) ?? 0, 0, 0]
  for (let min = desde.min; min <= desde.min + minutos; min++) {
    const h = que(min)
    const ahora = min * MIN
    if (h.salida) {
      tamano += 10
      cuando = ahora
    }
    bytes += h.bytes ?? 0
    if (h.nace) nacio = ahora
    const uno = { pid: 5, padre: 1, nacio, nombre: 'node.exe', escribio: bytes }
    v = alMirar(v, p, { ahora, salida: { cuando, tamano }, procesos: [uno] })
    if (min % 3 === 0) v = alBuscar(v, ahora, { archivo: h.archivo ? { cuando: ahora } : null, entero: true })
    const c = comoAnda(v, p)
    if (c.como === 'colgado') return { como: c.como, min, porque: c.porque, v }
  }
  return { ...comoAnda(v as Vigilado, p), min: desde.min + minutos, v: v as Vigilado }
}

describe('si avanza o está colgado', () => {
  it('sin ninguna señal se corta pasados los 20 minutos, no antes', () => {
    const r = pasan(60, () => ({}))
    expect(r.como).toBe('colgado')
    expect(r.min).toBeGreaterThanOrEqual(20)
    expect(r.min).toBeLessThanOrEqual(25)
  })

  it('uno lento que escribe, en su salida o en un archivo suyo, no se corta', () => {
    expect(pasan(85, (m) => ({ salida: m % 15 === 0 })).como).toBe('anda')
    expect(pasan(85, (m) => ({ archivo: m % 15 === 0 })).como).toBe('anda')
  })

  it('el que late sin escribir nada a la vista: duda a los 20 minutos, se corta a la hora', () => {
    for (const late of [{ bytes: 1_000_000 }, { nace: true }]) {
      expect(pasan(30, () => late).como).toBe('duda')
      const r = pasan(100, () => late)
      expect([r.como, r.min >= 60 && r.min <= 65]).toEqual(['colgado', true])
    }
    // Los mensajes de una app quieta no cuentan como movimiento.
    expect(pasan(60, () => ({ bytes: 5_000 })).min).toBeLessThanOrEqual(25)
  })

  it('escribe y no termina: se avisa a la hora y media y se corta a las cuatro', () => {
    expect(pasan(100, () => ({ salida: true }))).toMatchObject({
      como: 'duda',
      porque: 'corre hace 1 h 40 min',
    })
    expect(pasan(300, () => ({ salida: true }))).toMatchObject({ como: 'colgado', min: 240 })
  })

  it('si su carpeta no se pudo mirar entera, se duda y no se corta', () => {
    let v: Vigilado | null = null
    for (let min = 0; min <= 90; min++) {
      v = alMirar(v, PRUEBAS, { ahora: min * MIN, salida: { cuando: 0, tamano: 0 }, procesos: [] })
      v = alBuscar(v, min * MIN, { archivo: null, entero: false })
      expect(comoAnda(v, PRUEBAS).como).not.toBe('colgado')
    }
    expect(comoAnda(v as Vigilado, PRUEBAS).como).toBe('duda')
  })

  it('con el turno del motor nunca se corta', () => {
    const p: Corre = { ...PRUEBAS, turno: 'motor' }
    expect(pasan(40, () => ({}), p).como).toBe('anda')
    expect(pasan(1_000, () => ({}), p).como).toBe('duda')
    expect(pasan(1_000, () => ({ salida: true }), p).como).toBe('duda')
  })

  it('con los minutos que dijo su IA espera eso', () => {
    const p: Corre = { ...PRUEBAS, minutos: 120 }
    expect(pasan(115, () => ({}), p).como).toBe('anda')
    expect(pasan(200, () => ({}), p)).toMatchObject({ como: 'colgado' })
  })

  it('lo que dejó abierto al terminar no se corta a los 20 minutos: se avisa', () => {
    expect(pasan(30, () => ({}), { ...PRUEBAS, ordenTermino: 1 }).como).toBe('duda')
  })

  it('el rato que durmió la PC no cuenta', () => {
    const antes = pasan(15, () => ({}))
    const r = pasan(60, () => ({}), PRUEBAS, { v: antes.v, min: 15 + 8 * 60 })
    expect(r.como).toBe('colgado')
    // Le faltaban unos 5 minutos, y después de dormir se lo mira al menos 10.
    expect(r.min - 15 - 8 * 60).toBeGreaterThanOrEqual(PLAZOS.mirar / MIN)
    expect(r.porque).not.toContain('8 h')
  })

  it('uno que ya estaba colgado al abrir Iridium se resuelve a los 10 minutos', () => {
    const r = pasan(60, () => ({}), PRUEBAS, { v: null, min: 600 })
    expect([r.como, r.min]).toEqual(['colgado', 610])
  })
})

describe('lo que se le dice a su IA', () => {
  it('qué pasó y lo último que escribió, y en la conversación es una línea de Iridium', () => {
    const e = { id: 'E-1', entrega: [] } as unknown as Parameters<typeof mensajeDeAvisos>[0]
    const aviso = { detalle: 'probar.bat', motivo: 'lleva 21 min sin escribir nada', final: 'paso 7' }
    const cortado = mensajeDeAvisos(e, [{ por: 'colgado', ...aviso }], 'D:/p/Alfa')
    expect(cortado).toContain('paso 7')
    expect(leerDeEncargos(cortado)?.linea).toBe(
      'Iridium le contó a la IA: se cortó «probar.bat», que estaba colgado',
    )
    const duda = mensajeDeAvisos(e, [{ por: 'duda', ...aviso }], 'D:/p/Alfa')
    expect(duda).toContain('`minutos`')
    expect(leerDeEncargos(duda)?.linea).toBe('Iridium le contó a la IA: «probar.bat» puede estar colgado')
    expect(esDeEncargos('«Esto» puede estar colgado: ¿lo miras?')).toBe(false)
  })
})

describe.runIf(process.platform === 'win32')('en Windows', () => {
  let raiz: string
  let alfa: string
  let lanzados: Programa[]
  let sueltos: ChildProcess[]
  const node = `"${process.execPath}"`
  const guion = (nombre: string, texto: string) => writeFile(join(alfa, nombre), texto, 'utf8')
  const lanzar = async (orden: string) => {
    const p = await lanzarPrograma(join(raiz, 'datos'), {
      orden,
      carpeta: alfa,
      proyecto: alfa,
      encargo: 'E-1',
      turno: 'pruebas',
    })
    lanzados.push(p)
    return p
  }
  const hastaQue = (nombre: string) =>
    vi.waitFor(() => expect(existsSync(join(alfa, nombre))).toBe(true), { timeout: 30_000, interval: 100 })

  beforeEach(async () => {
    raiz = await mkdtemp(join(tmpdir(), 'iridium-t408-'))
    alfa = join(raiz, 'Alfa')
    await mkdir(alfa, { recursive: true })
    lanzados = []
    sueltos = []
  })
  afterEach(async () => {
    for (const p of lanzados) await cerrarPrograma(p)
    for (const s of sueltos) s.kill()
    await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 })
  })

  it('el colgado se corta entero, con el hijo que gasta procesador y su padre ya muerto; uno igual ajeno, no', async () => {
    // Como el de verdad: el que lo abrió ya no está, el hijo gasta un núcleo y el primero espera para siempre.
    await guion(
      'gira.cjs',
      "require('node:fs').writeFileSync(process.argv[2], String(process.pid)); for (;;) {}",
    )
    await guion(
      'medio.cjs',
      "require('node:child_process').spawn(process.execPath, ['gira.cjs', 'suyo.pid'], { detached: true, stdio: 'ignore', windowsHide: true }).unref()",
    )
    await guion(
      'cuelga.cjs',
      "require('node:child_process').spawnSync(process.execPath, ['medio.cjs']); require('node:fs').writeFileSync('resto.txt', 'quedó en el paso 7'); setInterval(() => {}, 1000)",
    )
    const ajeno = spawn(process.execPath, ['gira.cjs', 'ajeno.pid'], { cwd: alfa, windowsHide: true })
    sueltos.push(ajeno)
    const p = await lanzar(`${node} cuelga.cjs`)
    await Promise.all(['suyo.pid', 'ajeno.pid', 'resto.txt'].map(hastaQue))
    const suyo = Number(await readFile(join(alfa, 'suyo.pid'), 'utf8'))
    // Lo anota quien acompaña a la orden, una vez por segundo.
    await vi.waitFor(async () => expect((await mirarPrograma(p)).hijos.map((h) => h.pid)).toContain(suyo), {
      timeout: 30_000,
      interval: 500,
    })
    const lista = await procesos()
    const hijo = lista.find((x) => x.pid === suyo)
    if (!hijo) throw new Error('El hijo no está corriendo.')
    // Windows vuelve a usar los números: uno con el del padre que nació después del hijo es otro programa (T-442).
    expect(lista.some((x) => x.pid === hijo.padre && x.nacio <= hijo.nacio)).toBe(false)
    expect(lista.every((x) => typeof x.escribio === 'number')).toBe(true)
    // Lo que mandó a su archivo le llega a su IA aunque su salida esté vacía.
    expect(await finalDe(p)).toContain('quedó en el paso 7')

    const e = await cerrarPrograma(p)
    expect([e.abierto, e.codigo]).toEqual([false, undefined])
    const quedan = (await procesos()).map((x) => x.pid)
    expect(quedan).not.toContain(suyo)
    expect(quedan).toContain(ajeno.pid)
  })

  it('ve que avanza el que solo escribe en su archivo, sin cerrarlo, y no mira lo de node_modules', async () => {
    await mkdir(join(alfa, 'salida'))
    await mkdir(join(alfa, 'node_modules'))
    await guion(
      'lento.cjs',
      "const f = require('node:fs').openSync('salida/resto.txt', 'a'); setInterval(() => require('node:fs').writeSync(f, 'x'), 200)",
    )
    const p = await lanzar(`${node} lento.cjs`)
    await hastaQue('salida/resto.txt')
    const antes = await salidaTocada(p)
    const desde = Date.now()
    await new Promise((r) => setTimeout(r, 1_500))
    expect(await salidaTocada(p)).toEqual(antes)
    const r = await ultimoArchivo(alfa, desde)
    expect([r.archivo?.ruta, r.entero]).toEqual([join(alfa, 'salida', 'resto.txt'), true])
    await cerrarPrograma(p)
    const fin = Date.now() + 5
    await writeFile(join(alfa, 'node_modules', 'x.txt'), '')
    expect(await ultimoArchivo(alfa, fin)).toEqual({ archivo: null, entero: true })
    expect((await ultimoArchivo(alfa, 0, -1)).entero).toBe(false)
    expect((await ultimoArchivo(join(dirname(alfa), 'no'), 0)).entero).toBe(false)
  })
})
