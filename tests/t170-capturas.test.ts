// T-170 (frente Diseño): las miniaturas como capturas. La lógica de guardarlas, con un fotógrafo de mentira: la clave de
// cada maqueta, la guardada que vuelve sin sacarla, una huella nueva que la reemplaza, la última pedida primero, el
// pedido repetido que espera la misma, y lo que no es una maqueta.
import { mkdtemp, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { CapturasMaquetas, claveDe, type Fotografo } from '../src/main/infra/diseno/capturas'

const ID = 'a1b2c3d4e5f6'
const url = (archivo: string) => `maqueta://${ID}/${archivo}`

class FotografoDePrueba implements Fotografo {
  sacadas: string[] = []
  cerrado = 0
  falla = new Set<string>()
  private soltar: (() => void) | null = null
  /** Si está trabado, cada `sacar` espera a `destrabar`. */
  trabado = false
  async sacar(u: string): Promise<Buffer | null> {
    if (this.trabado) await new Promise<void>((ok) => (this.soltar = ok))
    this.sacadas.push(u)
    return this.falla.has(u) ? null : Buffer.from(`jpg de ${u}`)
  }
  destrabar() {
    this.trabado = false
    this.soltar?.()
  }
  cerrar() {
    this.cerrado++
  }
}

let carpeta: string
beforeEach(async () => {
  carpeta = await mkdtemp(join(tmpdir(), 'iridium-t170-'))
})
afterEach(() => rm(carpeta, { recursive: true, force: true }))

describe('claveDe', () => {
  it('la misma maqueta da el mismo prefijo; otra huella, otro archivo', () => {
    const a = claveDe(url('pantallas/lista.html'), 'abc123')
    const b = claveDe(url('pantallas/lista.html'), 'def456')
    expect(a?.carpeta).toBe(ID)
    expect(a?.prefijo).toBe(b?.prefijo)
    expect(a?.nombre).not.toBe(b?.nombre)
    // Con una dirección puesta es otra miniatura.
    expect(claveDe(url('~calido/pantallas/lista.html'), 'abc123.1-2')?.prefijo).not.toBe(a?.prefijo)
  })
  it('solo una maqueta: ni otro esquema, ni algo que no es .html, ni `..`, ni una huella rara', () => {
    expect(claveDe('file:///C:/x/lista.html', 'abc')).toBeNull()
    expect(claveDe('https://ejemplo.com/lista.html', 'abc')).toBeNull()
    expect(claveDe(url('tokens.css'), 'abc')).toBeNull()
    expect(claveDe(url('pantallas/lista.html?v=1'), 'abc')).toBeNull()
    expect(claveDe('maqueta://otro/pantallas/lista.html', 'abc')).toBeNull()
    expect(claveDe(url('pantallas/lista.html'), '../../x')).toBeNull()
    expect(claveDe(url('pantallas/lista.html'), '')).toBeNull()
  })
})

describe('CapturasMaquetas', () => {
  it('la primera vez la saca y la guarda; la segunda vuelve guardada, sin sacarla', async () => {
    const f = new FotografoDePrueba()
    const c = new CapturasMaquetas(carpeta, f, 10)
    const d = await c.pedir(url('pantallas/lista.html'), 'h1')
    expect(d).toBe(
      `data:image/jpeg;base64,${Buffer.from(`jpg de ${url('pantallas/lista.html')}`).toString('base64')}`,
    )
    expect(f.sacadas).toHaveLength(1)
    // Otra vez (o con Iridium recién abierto, con otra instancia): la guardada.
    const otra = new CapturasMaquetas(carpeta, new FotografoDePrueba(), 10)
    expect(await otra.pedir(url('pantallas/lista.html'), 'h1')).toBe(d)
    expect(await c.pedir(url('pantallas/lista.html'), 'h1', true)).toBe(d)
    expect(f.sacadas).toHaveLength(1)
  })

  it('con otra huella (cambió la maqueta) la saca de nuevo y borra la vieja', async () => {
    const f = new FotografoDePrueba()
    const c = new CapturasMaquetas(carpeta, f, 10)
    await c.pedir(url('pantallas/lista.html'), 'h1')
    await c.pedir(url('pantallas/nota.html'), 'h1')
    expect(await c.pedir(url('pantallas/lista.html'), 'h2', true)).toBeNull()
    await c.pedir(url('pantallas/lista.html'), 'h2')
    expect(f.sacadas).toHaveLength(3)
    const quedan = await readdir(join(carpeta, ID))
    expect(quedan).toHaveLength(2)
    expect(quedan.some((n) => n.endsWith('-h2.jpg'))).toBe(true)
    expect(quedan.some((n) => n.endsWith('-h1.jpg'))).toBe(true) // la de nota
  })

  it('de a una, la última pedida primero; el pedido repetido espera la misma y pasa adelante', async () => {
    const f = new FotografoDePrueba()
    f.trabado = true
    const c = new CapturasMaquetas(carpeta, f, 10)
    const a = c.pedir(url('pantallas/a.html'), 'h')
    await new Promise((r) => setTimeout(r, 10)) // `a` ya se está sacando
    const b = c.pedir(url('pantallas/b.html'), 'h')
    const cc = c.pedir(url('pantallas/c.html'), 'h')
    await new Promise((r) => setTimeout(r, 10))
    const b2 = c.pedir(url('pantallas/b.html'), 'h') // se volvió a mirar: pasa adelante de c
    await new Promise((r) => setTimeout(r, 10))
    f.destrabar()
    const [ra, rb, rc, rb2] = await Promise.all([a, b, cc, b2])
    expect(rb).toBe(rb2)
    expect([ra, rc].every((x) => x?.startsWith('data:image/jpeg'))).toBe(true)
    expect(f.sacadas).toEqual([url('pantallas/a.html'), url('pantallas/b.html'), url('pantallas/c.html')])
  })

  it('si no se pudo sacar devuelve null y no guarda nada; al rato suelta la ventana', async () => {
    const f = new FotografoDePrueba()
    f.falla.add(url('pantallas/rota.html'))
    const c = new CapturasMaquetas(carpeta, f, 10)
    expect(await c.pedir(url('pantallas/rota.html'), 'h')).toBeNull()
    expect(await readdir(join(carpeta, ID)).catch(() => [])).toEqual([])
    await new Promise((r) => setTimeout(r, 40))
    expect(f.cerrado).toBe(1)
    // Lo que no es una maqueta ni se intenta.
    expect(await c.pedir('https://ejemplo.com/x.html', 'h')).toBeNull()
    expect(f.sacadas).toHaveLength(1)
  })
})
