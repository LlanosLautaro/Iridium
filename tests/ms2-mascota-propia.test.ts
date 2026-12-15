// Crear la mía (MS-I2, `modulos/mascotas/diseno-tecnico.md` › Crear la mía y editarla, Datos y Pruebas): la carpeta de
// una propia con su guía, el repaso al guardar (la versión limpia que se queda), lo que sirve el protocolo de una propia
// (solo de su carpeta) y olvidar sus conversaciones al borrarla.
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ANIMACIONES, direccionMascota } from '../src/compartido/mascotas'
import { AGENTS_MASCOTA, guiaDeMascota } from '../src/main/core/mascota'
import {
  carpetasDeMascotas,
  crearMascota,
  dibujoPedido,
  leerPropia,
  listaMascotas,
  nombreDePropia,
} from '../src/main/infra/mascotas'
import { ArchivoSesiones } from '../src/main/infra/sesiones'

const dibujo = (nombre: string | null, sin: string[] = [], extra = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${nombre ? `<title>${nombre}</title>` : ''}
<style>.estado{display:none}.estado:target{display:inline}</style>
${ANIMACIONES.filter((a) => !sin.includes(a))
  .map((a) => `<g class="estado" id="${a}"><circle cx="32" cy="32" r="20"/></g>`)
  .join('\n')}${extra}
</svg>`

const iridium = () => mkdtemp(join(tmpdir(), 'iridium-ms2-'))

describe('Crear la mía: la carpeta', () => {
  it('crea Mascotas\\Mascota 1 con la guía y las reglas, sin dibujo; la siguiente es Mascota 2', async () => {
    const base = await iridium()
    const una = await crearMascota(base, '9.9.9')
    expect(una).toBe(join(base, 'Mascotas', 'Mascota 1'))
    const guia = await readFile(join(una, 'GUIA.md'), 'utf8')
    expect(guia).toContain('Iridium 9.9.9')
    for (const a of ANIMACIONES) expect(guia).toContain(`\`${a}\``)
    expect(await readFile(join(una, 'AGENTS.md'), 'utf8')).toBe(AGENTS_MASCOTA)
    await expect(readFile(join(una, 'mascota.svg'), 'utf8')).rejects.toThrow()
    expect(await crearMascota(base, '9.9.9')).toBe(join(base, 'Mascotas', 'Mascota 2'))
    expect(await carpetasDeMascotas(base)).toHaveLength(2)
  })

  it('una borrada no se reusa: la siguiente lleva otro número (sus conversaciones se guardan por carpeta)', async () => {
    const base = await iridium()
    const una = await crearMascota(base, '1.0.0')
    await rm(una, { recursive: true })
    expect(await crearMascota(base, '1.0.0')).toBe(join(base, 'Mascotas', 'Mascota 2'))
  })

  it('la guía trae de ejemplo una de las de Iridium y la regla de Dormida sin nada al final', () => {
    const g = guiaDeMascota(dibujo('Brote'), '1.0.0')
    expect(g).toContain('<title>Brote</title>')
    expect(g).toContain('svg:not(:has(.estado:target)) #dormida')
  })

  it('una carpeta o un archivo que no son de Iridium dentro de Mascotas no cuentan', async () => {
    const base = await iridium()
    await mkdir(join(base, 'Mascotas', 'Otra cosa'), { recursive: true })
    expect(await carpetasDeMascotas(base)).toEqual([])
  })
})

describe('el repaso al guardar', () => {
  it('recién creada: vacía, «Mascota nueva», no se puede elegir', async () => {
    const base = await iridium()
    const c = await crearMascota(base, '1.0.0')
    const m = await leerPropia(c)
    expect(m).toMatchObject({ de: 'propia', id: 'Mascota 1', vacia: true, sePuedeMostrar: false })
    expect(await nombreDePropia(c)).toBe('Mascota nueva')
  })

  it('un dibujo limpio queda como la versión limpia, con su nombre y lo que le falta', async () => {
    const base = await iridium()
    const c = await crearMascota(base, '1.0.0')
    await writeFile(join(c, 'mascota.svg'), dibujo('Pancho', ['delegando']))
    const m = await leerPropia(c)
    expect(m).toMatchObject({ nombre: 'Pancho', sePuedeMostrar: true, vacia: false, faltan: ['delegando'] })
    expect(m.version).toBeGreaterThan(0)
    expect(await readFile(join(c, 'limpia.svg'), 'utf8')).toBe(dibujo('Pancho', ['delegando']))
    expect(await nombreDePropia(c)).toBe('Pancho')
  })

  it('sin <title>, «Mi mascota»', async () => {
    const base = await iridium()
    const c = await crearMascota(base, '1.0.0')
    await writeFile(join(c, 'mascota.svg'), dibujo(null))
    expect((await leerPropia(c)).nombre).toBe('Mi mascota')
  })

  it('con algo que no es dibujo: dice qué sobra y la elegida sigue con su última versión limpia', async () => {
    const base = await iridium()
    const c = await crearMascota(base, '1.0.0')
    await writeFile(join(c, 'mascota.svg'), dibujo('Pancho'))
    await leerPropia(c)
    await writeFile(join(c, 'mascota.svg'), dibujo('Pancho', [], '<script>fetch("x")</script>'))
    const m = await leerPropia(c)
    expect(m.sobra).toEqual(['un programa'])
    expect(m.detalle.join(' ')).toContain('script')
    expect(m.sePuedeMostrar).toBe(true)
    expect(await readFile(join(c, 'limpia.svg'), 'utf8')).toBe(dibujo('Pancho'))
  })

  it('con algo que no es dibujo desde el principio: no se puede mostrar', async () => {
    const base = await iridium()
    const c = await crearMascota(base, '1.0.0')
    await writeFile(join(c, 'mascota.svg'), dibujo('Pancho', [], '<image href="https://ejemplo.com/a.png"/>'))
    expect(await leerPropia(c)).toMatchObject({ sePuedeMostrar: false, sobra: ['una imagen de afuera'] })
  })

  it('a medio escribir: rota, y no se pisa la limpia', async () => {
    const base = await iridium()
    const c = await crearMascota(base, '1.0.0')
    await writeFile(join(c, 'mascota.svg'), dibujo('Pancho'))
    await leerPropia(c)
    await writeFile(join(c, 'mascota.svg'), '<svg xmlns="http://www.w3.org/2000/svg"><g class="estado"')
    const m = await leerPropia(c)
    expect(m).toMatchObject({ roto: true, sePuedeMostrar: true, nombre: 'Pancho' })
  })

  it('la lista trae las de Iridium y las propias, de la más vieja a la más nueva', async () => {
    const base = await iridium()
    await crearMascota(base, '1.0.0')
    await crearMascota(base, '1.0.0')
    const l = await listaMascotas(base)
    expect(l.iridium.length).toBe(4)
    expect(l.propias.map((m) => m.id)).toEqual(['Mascota 1', 'Mascota 2'])
  })
})

describe('el protocolo sirve una propia solo de su carpeta', () => {
  it('la limpia; con actual=1, el dibujo nuevo solo si pasa el repaso', async () => {
    const base = await iridium()
    const c = await crearMascota(base, '1.0.0')
    const url = (actual = false) =>
      direccionMascota(
        { de: 'propia', id: 'Mascota 1' },
        { animacion: 'leyendo', huella: 'x', quieta: false, actual },
      )
    expect(await dibujoPedido(url(), base)).toBeNull()
    await writeFile(join(c, 'mascota.svg'), dibujo('Pancho'))
    await leerPropia(c)
    expect(await dibujoPedido(url(), base)).toBe(dibujo('Pancho'))
    expect(await dibujoPedido(url(true), base)).toBe(dibujo('Pancho'))
    await writeFile(join(c, 'mascota.svg'), dibujo('Pancho', [], '<script>x</script>'))
    expect(await dibujoPedido(url(true), base)).toBeNull()
    expect(await dibujoPedido(url(), base)).toBe(dibujo('Pancho'))
  })

  it('nada fuera de Mascotas: ni rutas, ni otras carpetas, ni sin la carpeta de Iridium', async () => {
    const base = await iridium()
    await crearMascota(base, '1.0.0')
    await writeFile(join(base, 'secreto.svg'), dibujo('Secreto'))
    expect(await dibujoPedido('mascota://propia/..%2F..%2Fsecreto.svg', base)).toBeNull()
    expect(await dibujoPedido('mascota://propia/Mascota%201%2F..%2F..%2Fsecreto.svg', base)).toBeNull()
    expect(await dibujoPedido('mascota://propia/Tema.svg', base)).toBeNull()
    expect(await dibujoPedido('mascota://propia/Mascota%201.svg', null)).toBeNull()
  })
})

describe('Borrar: sus conversaciones se olvidan', () => {
  it('olvidarRuta saca solo las de esa carpeta', async () => {
    const base = await iridium()
    const archivo = join(base, 'sesiones.json')
    const s = new ArchivoSesiones(archivo)
    const resumen = (ruta: string) => ({
      ruta,
      empezadaEn: 'iridium' as const,
      ultimoUso: null,
      detenida: false,
      ultimoEstado: null,
      preguntas: [],
    })
    await s.guardar('a', resumen('C:/x/Mascotas/Mascota 1'))
    await s.guardar('b', resumen('C:/x/Tema'))
    await s.olvidarRuta('C:/x/Mascotas/Mascota 1')
    expect(await s.de('a')).toBeNull()
    expect(await s.de('b')).not.toBeNull()
    const enDisco = JSON.parse(await readFile(archivo, 'utf8'))
    expect(Object.keys(enDisco.conversaciones)).toEqual(['b'])
  })
})
