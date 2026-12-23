// Los frentes de un proyecto para el celular (T-320): las mismas tarjetas que Frentes de la PC, con su camino y lo que
// espera cada uno. Al final, el servidor de verdad.
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { FrentesCelular, ProyectoAbierto, ProyectosCelular } from '../src/compartido/celular'
import type { TarjetaProyecto } from '../src/compartido/puente'
import { archivoCelular } from '../src/main/infra/celular'
import { redFalsa } from '../src/main/infra/red-local'
import { Celular } from '../src/main/puente/celular'
import { escribirFrentes, escribirHitos, frentesDe } from './muestras/frentes-celular'

let raiz: string
beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-frentes-'))
})
afterEach(async () => {
  await rm(raiz, { recursive: true, force: true })
})

describe('los frentes para el celular', () => {
  it('van en el orden de la PC, con lo que sigue y sus señales', async () => {
    await escribirFrentes(raiz)
    const { frentes } = await frentesDe(raiz, ['paquetes'])
    expect(frentes.map((f) => [f.nombre, f.grupo, f.detalle])).toEqual([
      ['Paquetes', 'activos', 'Migrar los paquetes al formato nuevo'],
      ['Núcleo', 'activos', 'Ordenar los avisos por fecha'],
      ['Galería', 'activos', 'Las miniaturas en carpetas grandes'],
      ['Avisos', 'activos', 'Elegir el sonido'],
      ['Exportar', 'empezar', '1 aprobado'],
      ['Viejo', 'archivados', 'Todo hecho'],
    ])
    const de = (n: string) => frentes.find((f) => f.nombre === n)
    expect(de('Paquetes')).toMatchObject({ trabajando: true, avance: 'sola', motivo: null })
    expect(de('Galería')).toMatchObject({ trabajando: false, preguntas: 1, frenan: 1, estado: 'En curso' })
    expect(de('Galería')?.teEsperan.map((q) => q.codigo)).toEqual(['Q-5'])
    expect(de('Galería')?.aprobado.map((t) => t.codigo)).toEqual(['T-4'])
    expect(de('Avisos')).toMatchObject({ pausa: true, motivo: 'No avanza sola: el frente está en pausa' })
    expect(de('Núcleo')?.aprobado).toEqual([
      { codigo: 'T-7', titulo: 'Ordenar los avisos por fecha', enCurso: true },
    ])
    expect(de('Viejo')).toMatchObject({ estado: 'Archivado', nota: expect.stringContaining('Todo hecho') })
  })

  it('un frente con la ruta toda hecha y algo aprobado sin lugar dice por qué no avanza', async () => {
    await escribirFrentes(raiz, {
      'docs/trabajo.md':
        '# Trabajo\n\n## T-9 — Copiar a un disco externo\nEstado: pendiente · Frente: Viejo · Fecha: 2026-12-01\n',
    })
    const viejo = (await frentesDe(raiz)).frentes.find((f) => f.nombre === 'Viejo')
    expect(viejo).toMatchObject({ grupo: 'activos', avance: null, nota: null })
    expect(viejo?.motivo).toContain('le dé su lugar en la ruta')
  })

  it('el camino lleva qué espera cada paso y ningún documento de la PC', async () => {
    await escribirFrentes(raiz)
    const datos = await frentesDe(raiz)
    const pasos = datos.frentes.find((f) => f.nombre === 'Galería')?.pasos ?? []
    expect(pasos[3]).toMatchObject({ marca: 'viene', espera: 'Q-5', marcas: { tamano: 'chico' } })
    expect(pasos[3]?.ramas).toHaveLength(1)
    expect(pasos[5]).toMatchObject({
      texto: 'Compartir un álbum (cuando esté Exportar)',
      marcas: { depende: true },
    })
    expect(JSON.stringify(datos)).not.toContain('estado.md')
  })

  it('antes de la operación y sin frentes, el camino de los hitos', async () => {
    await escribirHitos(raiz)
    const { frentes } = await frentesDe(raiz)
    expect(frentes.map((f) => [f.nombre, f.estado])).toEqual([['Hitos', 'Hito 7 · Construcción']])
    expect(frentes[0]?.pasos.at(-1)?.ramas.map((r) => r.texto)).toEqual(['El esqueleto', 'El editor'])
  })
})

describe('el servidor', () => {
  const tarjeta = (nombre: string, framework: TarjetaProyecto['framework']): TarjetaProyecto => ({
    nombre,
    ruta: `C:\\Proyectos\\${nombre}`,
    inicial: nombre.slice(0, 2),
    estado: 'en-desarrollo',
    descripcion: '',
    archivado: false,
    reemplazadoPor: null,
    icono: null,
    problema: null,
    hito: null,
    preguntas: { sinResponder: 0, frenan: 0, respondidas: 0 },
    revision: 0,
    skills: 0,
    framework,
    ultimoCambio: null,
  })
  const conServidor = async (
    frentes: (() => Promise<FrentesCelular | null>) | undefined,
    hacer: (pedir: (camino: string, clave?: string) => Promise<Response>) => Promise<void>,
  ) => {
    const c = new Celular({
      archivo: archivoCelular(join(raiz, 'celular.json')),
      red: redFalsa('falso'),
      puerto: 0,
      version: '9.9.9',
      proyectos: async () => ({
        tipo: 'lista',
        raiz: 'C:\\Proyectos',
        proyectos: [tarjeta('Alfa', { avisos: [] }), tarjeta('Beta', null)],
        iridium: { carpeta: '', ideas: null, skills: null, mudanza: null },
      }),
      preguntas: async (ruta) => ({ tipo: 'ok', ruta, pendientes: [] }),
      responder: async () => ({ tipo: 'no-esta' }),
      ideas: async () => ({ tipo: 'ok', ideas: [] }),
      anotar: async () => ({ tipo: 'error', mensaje: '' }),
      frentes,
      alCambio: () => {},
      registrar: () => {},
    })
    try {
      const e = await c.emparejar()
      if (e.tipo !== 'emparejando') throw new Error(e.tipo)
      const url = `http://${e.direccion}`
      const r = await fetch(`${url}/api/emparejar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ codigo: e.codigo, nombre: 'Pixel' }),
      })
      const { clave: propia } = (await r.json()) as { clave: string }
      await hacer((camino, clave = propia) =>
        fetch(`${url}${camino}`, { headers: { Authorization: `Bearer ${clave}` } }),
      )
    } finally {
      await c.cerrar()
    }
  }
  const ids = async (pedir: (camino: string) => Promise<Response>) =>
    ((await (await pedir('/api/proyectos')).json()) as ProyectosCelular).proyectos.map((p) => p.id)

  it('da los frentes de un proyecto con framework, y el proyecto dice que los tiene', async () => {
    await escribirFrentes(raiz)
    await conServidor(
      () => frentesDe(raiz),
      async (pedir) => {
        const [alfa, beta] = await ids(pedir)
        const abierto = (await (await pedir(`/api/proyectos/${alfa}`)).json()) as ProyectoAbierto
        expect(abierto.conFrentes).toBe(true)
        const r = (await (await pedir(`/api/frentes/${alfa}`)).json()) as FrentesCelular
        expect(r.frentes[0]?.nombre).toBe('Paquetes')
        const sin = (await (await pedir(`/api/proyectos/${beta}`)).json()) as ProyectoAbierto
        expect(sin.conFrentes).toBeUndefined()
        expect((await pedir(`/api/frentes/${beta}`)).status).toBe(404)
        expect((await pedir(`/api/frentes/${alfa}`, 'otra')).status).toBe(401)
      },
    )
  })

  it('una PC que no los ofrece no lo dice y contesta que no están', async () => {
    await conServidor(undefined, async (pedir) => {
      const [alfa] = await ids(pedir)
      expect((await (await pedir(`/api/proyectos/${alfa}`)).json()) as ProyectoAbierto).not.toHaveProperty(
        'conFrentes',
      )
      expect((await pedir(`/api/frentes/${alfa}`)).status).toBe(404)
    })
  })
})
