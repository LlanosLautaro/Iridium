// Lo citado a la vista (T-222, D-332): Iridium reconoce en una pregunta las maquetas, los diagramas, los dibujos en
// texto y los sitios que ya cita, sin formato nuevo, y los da a la tarjeta con topes; el control marca una maqueta
// citada que no está; la vista previa de un sitio se baja una vez y queda en los datos de Iridium.
import { mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { PendienteVista } from '../src/compartido/puente'
import { Pendientes } from '../src/main/app/pendientes'
import { REINTENTO_MS, VistasDeSitios } from '../src/main/app/vista-de-sitio'
import type { ParaLaVista } from '../src/main/app/vista-previa'
import { dibujoDe, maquetasCitadas, nombreDeMaqueta, sitiosCitados } from '../src/main/core/citado'
import { reglaPreguntas } from '../src/main/core/control/preguntas'
import type { ArchivosControl } from '../src/main/core/control/tipos'
import { ArchivoBorradores } from '../src/main/infra/borradores'

describe('reconocer lo citado (core/citado)', () => {
  it('las maquetas por su ruta, con o sin docs/, y las versiones; sin repetir y en orden', () => {
    expect(
      maquetasCitadas([
        'Se ve en `diseno/pantallas/tienda.html` y en docs/diseno/pantallas/tienda-app.html.',
        'La B: `diseno/versiones/tienda/b.html`; otra vez diseno/pantallas/tienda.html',
        'No: pantallas/suelta.html, misdiseno/pantallas/x.html, diseno/tokens.css',
      ]),
    ).toEqual(['pantallas/tienda.html', 'pantallas/tienda-app.html', 'versiones/tienda/b.html'])
  })

  it('el nombre de la maqueta sale del índice; el de una versión, con su letra', () => {
    const nombres = new Map([['pantallas/tienda.html', 'La Tienda']])
    expect(nombreDeMaqueta('pantallas/tienda.html', nombres)).toBe('La Tienda')
    expect(nombreDeMaqueta('versiones/tienda/b.html', nombres)).toBe('La Tienda · versión B')
    expect(nombreDeMaqueta('pantallas/otra.html', nombres)).toBe('otra')
  })

  it('los sitios: enlaces enteros https, sin el punto o el paréntesis que los cierra', () => {
    expect(
      sitiosCitados([
        'Se baja de https://tailscale.com/download. También (https://ejemplo.org/a?b=1), y https://tailscale.com/download otra vez.',
        'No: http://inseguro.com ni https://localhost',
      ]),
    ).toEqual(['https://tailscale.com/download', 'https://ejemplo.org/a?b=1'])
  })

  it('el primer diagrama o dibujo en texto de una sección; un bloque de código común, no', () => {
    const seccion = [
      'Texto.',
      '```ts',
      'const a = 1',
      '```',
      '```',
      '┌────┐',
      '│ Hola │',
      '└────┘',
      '```',
    ].join('\n')
    expect(dibujoDe(seccion)).toEqual({ tipo: 'dibujo', markdown: '```\n┌────┐\n│ Hola │\n└────┘\n```' })
    expect(dibujoDe('```mermaid\nflowchart LR\n  A --> B\n```')?.tipo).toBe('diagrama')
    expect(dibujoDe('```\nflowchart TD\n  A --> B\n```')?.tipo).toBe('diagrama')
    expect(dibujoDe('```ts\nconst a = 1\n```')).toBeNull()
    expect(dibujoDe('Sin bloques.')).toBeNull()
  })
})

let carpeta: string
let datos: string

async function escribir(ruta: string, texto: string) {
  await mkdir(join(carpeta, ruta, '..'), { recursive: true })
  await writeFile(join(carpeta, ruta), texto)
}

const ESTADO = `# Estado

## Preguntas abiertas
- **Q-1 — ¿La Tienda va como está en su UX?**
  Tipo: decisión
  Decide: si la Tienda queda como en las maquetas.
  Contexto: se ve en \`diseno/pantallas/tienda.html\`, \`diseno/pantallas/tienda-app.html\`, \`diseno/versiones/tienda/b.html\`, \`diseno/pantallas/borrada.html\` y \`diseno/pantallas/quinta.html\`. El recorrido, en \`04-ux.md\` › F-12, y la pantalla en W-4.
  Opciones:
  A) Así (recomendada: está probada) — sigo con la construcción
  B) Otra — la rehago
- **Q-2 — Instala Tailscale**
  Tipo: tarea
  Contexto: se baja de https://tailscale.com/download.
  - [ ] Lo instalé desde https://ejemplo.org/guia
- **Q-3 — ¿Nada que mirar?**
  Tipo: consulta
  Contexto: D-1.

## Próximo paso
Seguir.
`

beforeEach(async () => {
  carpeta = await mkdtemp(join(tmpdir(), 'iridium-citado-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-citado-datos-'))
  await escribir('docs/estado.md', ESTADO)
  await escribir('docs/decisiones.md', '# Decisiones\n\n## D-1 — Algo\nTexto.\n')
  await escribir(
    'docs/04-ux.md',
    '# UX\n\n### F-12 — Volver\nAntes:\n\n```mermaid\nflowchart LR\n  A --> B\n```\n\n### W-4 — El aviso\n\n```\n┌──────┐\n│ Hola │\n└──────┘\n```\n',
  )
  await escribir(
    'docs/diseno/README.md',
    '# Diseño\n\n## Pantallas\n| Pantalla | Sección | Archivo | En la app |\n|---|---|---|---|\n| La Tienda | Tienda | `pantallas/tienda.html` | — |\n| Una app | Tienda | `pantallas/tienda-app.html` | — |\n',
  )
  for (const a of [
    'pantallas/tienda.html',
    'pantallas/tienda-app.html',
    'versiones/tienda/b.html',
    'pantallas/quinta.html',
  ])
    await escribir(`docs/diseno/${a}`, '<!doctype html><title>x</title>')
})

afterEach(async () => {
  await rm(carpeta, { recursive: true, force: true })
  await rm(datos, { recursive: true, force: true })
})

async function leer(): Promise<PendienteVista[]> {
  const p = new Pendientes(new ArchivoBorradores(join(datos, 'borradores.json')), () => 1000)
  const r = await p.proyecto(carpeta)
  if (r.tipo !== 'ok') throw new Error(r.mensaje)
  return r.pendientes
}

describe('lo citado en la tarjeta (Pendientes)', () => {
  it('las maquetas, hasta 4, con su nombre y la que falta; los diagramas y dibujos de las secciones citadas', async () => {
    const q1 = (await leer()).find((p) => p.codigo === 'Q-1')
    expect(q1?.citado.maquetas).toEqual([
      { archivo: 'pantallas/tienda.html', nombre: 'La Tienda', falta: false },
      { archivo: 'pantallas/tienda-app.html', nombre: 'Una app', falta: false },
      { archivo: 'versiones/tienda/b.html', nombre: 'La Tienda · versión B', falta: false },
      { archivo: 'pantallas/borrada.html', nombre: 'borrada', falta: true },
    ])
    expect(q1?.citado.dibujos.map((d) => [d.tipo, d.etiqueta, d.ruta, d.ancla])).toEqual([
      ['diagrama', '04-ux.md › F-12', 'docs/04-ux.md', 'f-12'],
      ['dibujo', 'W-4', 'docs/04-ux.md', 'w-4'],
    ])
    expect(q1?.citado.dibujos[0]?.html).toContain('language-mermaid')
    expect(q1?.citado.dibujos[1]?.html).toContain('│ Hola │')
    expect(q1?.citado.sitios).toEqual([])
  })

  it('los sitios del contexto y de las casillas, con su nombre; sin nada que mirar, vacío', async () => {
    const ps = await leer()
    expect(ps.find((p) => p.codigo === 'Q-2')?.citado.sitios).toEqual([
      { url: 'https://tailscale.com/download', sitio: 'tailscale.com' },
    ])
    // El de una casilla, junto a ella (T-401).
    expect(ps.find((p) => p.codigo === 'Q-2')?.junto.puntos.flatMap((x) => x.citado.sitios)).toEqual([
      { url: 'https://ejemplo.org/guia', sitio: 'ejemplo.org' },
    ])
    expect(ps.find((p) => p.codigo === 'Q-3')?.citado).toEqual({
      maquetas: [],
      capturas: [],
      dibujos: [],
      sitios: [],
      plugins: [],
    })
  })
})

describe('el control', () => {
  it('marca una maqueta citada que no está en docs/diseno/', () => {
    const a: ArchivosControl = {
      estados: [{ ruta: 'docs/estado.md', texto: ESTADO }],
      trabajo: null,
      respuestas: new Map(),
      documentos: [],
      frentes: [],
      diseno: {
        textos: [],
        existentes: new Set([
          'pantallas/tienda.html',
          'pantallas/tienda-app.html',
          'versiones/tienda/b.html',
          'pantallas/quinta.html',
        ]),
      },
    }
    const avisos = reglaPreguntas(a).filter((x) => x.texto.includes('maqueta'))
    expect(avisos.map((x) => x.texto)).toEqual([
      'Q-1: cita la maqueta `diseno/pantallas/borrada.html`, que no está en `docs/diseno/`: corrige la ruta o sácala',
    ])
    expect(avisos[0]?.linea).toBe(4)
  })
})

describe('la vista previa de un sitio (VistasDeSitios)', () => {
  const PNG = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==',
    'base64',
  )
  const con = (pedidas: string[]): ParaLaVista => ({
    pagina: async (url) => {
      pedidas.push(url)
      if (url.includes('sin-vista')) return { html: '<p>nada</p>', url }
      return {
        html: '<head><meta property="og:title" content="Download Tailscale"><meta property="og:description" content="Para todo."><meta property="og:image" content="https://tailscale.com/i.png"></head>',
        url,
      }
    },
    imagen: async () => ({ bytes: PNG, mime: 'image/png' }),
    imagenes: { achicar: () => null } as unknown as ParaLaVista['imagenes'],
  })

  it('la baja una vez y la guarda en los datos de Iridium; después sale de ahí, sin pedirla', async () => {
    const pedidas: string[] = []
    const sitios = new VistasDeSitios(join(datos, 'sitios'), () => con(pedidas))
    const v = await sitios.de('https://tailscale.com/download')
    expect(v).toMatchObject({
      tipo: 'ok',
      titulo: 'Download Tailscale',
      descripcion: 'Para todo.',
      sitio: 'tailscale.com',
    })
    expect(v.tipo === 'ok' && v.imagen).toMatch(/^data:image\/png;base64,/)
    const otra = new VistasDeSitios(join(datos, 'sitios'), () => con(pedidas))
    expect(await otra.de('https://tailscale.com/download')).toEqual(v)
    expect(pedidas).toEqual(['https://tailscale.com/download'])
    expect(await readdir(join(datos, 'sitios'))).toHaveLength(1)
  })

  it('sin vista previa, nada; se vuelve a probar al otro día. La red de la casa y http, ni se piden', async () => {
    const pedidas: string[] = []
    let ahora = 0
    const sitios = new VistasDeSitios(
      join(datos, 'sitios'),
      () => con(pedidas),
      () => ahora,
    )
    expect(await sitios.de('https://ejemplo.org/sin-vista')).toEqual({ tipo: 'nada' })
    expect(await sitios.de('https://ejemplo.org/sin-vista')).toEqual({ tipo: 'nada' })
    expect(pedidas).toHaveLength(1)
    ahora = REINTENTO_MS + 1
    await sitios.de('https://ejemplo.org/sin-vista')
    expect(pedidas).toHaveLength(2)
    expect(await sitios.de('https://192.168.0.1/x')).toEqual({ tipo: 'nada' })
    expect(await sitios.de('http://ejemplo.org/')).toEqual({ tipo: 'nada' })
    expect(pedidas).toHaveLength(2)
  })
})
