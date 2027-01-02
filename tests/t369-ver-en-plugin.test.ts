// Lo que la IA nombra de un plugin (T-369, D-434): la cita, cómo se ve en el chat, en una pregunta y en el celular, lo
// que marca el control y cómo le llega al plugin, después de `mostrar` y solo como un dato.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { citadoCelular, htmlParaCelular, preguntaEntera, sinMarcas } from '../src/main/app/celular'
import { controlarProyecto } from '../src/main/app/control'
import { Documentos } from '../src/main/app/documentos'
import { Pendientes } from '../src/main/app/pendientes'
import { Plugins } from '../src/main/app/plugins'
import { citasDePlugin, citasMalEscritas, leerDestino } from '../src/main/core/cita-plugin'
import { ArchivoBorradores } from '../src/main/infra/borradores'
import { ImagenesDeDocs } from '../src/main/infra/imagenes-docs'
import { ArchivoDePlugins, leerFichas, nombreDePlugin } from '../src/main/infra/plugins'
import type { ResultadoEvento } from '../src/main/plugins/anfitrion'

let raiz: string
let alfa: string
const escribir = async (ruta: string, texto: string) => {
  await mkdir(join(alfa, ruta, '..'), { recursive: true })
  await writeFile(join(alfa, ruta), texto)
}
const ESTADO = `# Estado

## Preguntas abiertas
- **Q-1 — ¿Va la mochila?**
  Tipo: decisión
  Decide: cuál va.
  Contexto: [La mochila](plugin:modelos/mochila) (\`evidencia/mochila.png\`), al lado de \`evidencia/otra.png\`.
  Opciones:
  A) Sí (recomendada: se ve bien) — sigo
  B) No — la rehago
- **Q-2 — Mira estas**
  Tipo: prueba
  Contexto: \`plugin:modelos/mochila\`, [Sola](plugin:modelos), [Con espacio](plugin:modelos/la mochila) y [Bien](<plugin:modelos/la mochila>).
  - [ ] [La nube](plugin:sonidos/nube) (\`evidencia/otra.png\`) se oye
  - [ ] [Una vieja](plugin:viejo/x) (\`evidencia/otra.png\`) se ve
- **Q-3 — ¿Cuál?**
  Tipo: decisión
  Decide: cuál va.
  Opciones:
  A) [La mochila](plugin:modelos/mochila) (recomendada: sí) — sigo
  B) No — la rehago

## Próximo paso
Seguir.
`
beforeAll(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-t369-'))
  alfa = join(raiz, 'Alfa')
  await escribir('docs/estado.md', ESTADO)
  await escribir('docs/README.md', '# Docs\n\n**Framework:** 2026-12-29\n')
  await escribir('docs/evidencia/mochila.png', 'png')
  await escribir('docs/evidencia/otra.png', 'png')
  for (const [carpeta, nombre, codigo] of [
    ['modelos', 'Modelos', `export default ($) => { $.al('ver', () => {}) }`],
    ['viejo', 'Viejo', `export default ($) => { $.al('mostrar', () => {}) }`],
  ] as const) {
    await escribir(`.iridium/plugins/${carpeta}/plugin.json`, JSON.stringify({ contrato: 1, nombre }))
    await escribir(`.iridium/plugins/${carpeta}/plugin.js`, codigo)
  }
})
afterAll(() => rm(raiz, { recursive: true, force: true }))

const documentos = () => {
  const im = new ImagenesDeDocs()
  return new Documentos(
    (c) => im.de(c),
    (c) => im.mirar(c),
    (c) => (p) => nombreDePlugin(c, p),
  )
}

describe('la cita', () => {
  it('dice qué plugin y qué mostrar, con espacios y barras; sin una de las dos, no es', () => {
    expect(leerDestino('plugin:modelos/armas/la%20mochila.glb')).toEqual({
      carpeta: 'modelos',
      que: 'armas/la mochila.glb',
    })
    expect(leerDestino('plugin:modelos/100%')?.que).toBe('100%')
    for (const mal of ['plugin:modelos', 'plugin:modelos/', 'plugin:../x', 'plugin:Modelos/x', 'plugin:/x'])
      expect(leerDestino(mal), mal).toBeNull()
    expect(leerDestino('plugin:a/x%0Ay')).toBeNull()
    expect(leerDestino(`plugin:a/${'x'.repeat(301)}`)).toBeNull()
  })
  it('se lee del texto con lo que sigue en su renglón hasta la otra', () => {
    const r = citasDePlugin('[A](plugin:m/a(1)) `a.png` y [**B**](<plugin:m/b c>) `b.png`\n`c.png`')
    expect(r.map((c) => [c.nombre, c.que, c.resto])).toEqual([
      ['A', 'a(1)', ' `a.png` y '],
      ['B', 'b c', ' `b.png`'],
    ])
  })
  it('la mal escrita se reconoce; una palabra con dos puntos, no', () => {
    expect(citasMalEscritas('[A](plugin:m) y [B](plugin:m/b c) y `plugin:m/x`')).toHaveLength(3)
    expect(citasMalEscritas('[A](plugin:m/a), el plugin: anda, y `mi-plugin:x/y`')).toEqual([])
  })
})

describe('en el chat', () => {
  it('va su captura con el botón, una vez, y la otra imagen aparte', async () => {
    const d = await documentos().de(alfa)
    const html = d.htmlDelChat(
      'Quedó [La mochila](plugin:modelos/mochila) (`docs/evidencia/mochila.png`) y `docs/evidencia/otra.png`. Otra vez [ella](plugin:modelos/mochila).',
    )
    expect(html.match(/en-plugin/g)).toHaveLength(1)
    expect(html).toMatch(
      /<span class="mirar-chat en-plugin"><img [^>]*data-ruta="docs\/evidencia\/mochila\.png"[^>]*><button [^>]*data-plugin="modelos" data-que="mochila"[^>]*>Ver La mochila en Modelos<\/button><\/span><span class="mirar-chat"><img [^>]*otra\.png/,
    )
    // En el celular, las dos capturas y nada para tocar.
    const cel = htmlParaCelular(html)
    expect([...cel.matchAll(/data-ver="([^"]+)"/g)].map((m) => m[1])).toEqual([
      'docs/evidencia/mochila.png',
      'docs/evidencia/otra.png',
    ])
    expect(cel).not.toMatch(/button|plugin/)
    // Tampoco la ruta de la captura, que ya se ve; la que no está queda escrita.
    expect(cel).toContain('Quedó La mochila')
    expect(cel).not.toMatch(/La mochila\s*\(/)
    const lejos = '[La mochila](plugin:modelos/mochila) y [el sitio](https://a.com) (`evidencia/otra.png`)'
    expect(htmlParaCelular(d.htmlDelChat(lejos))).toContain('evidencia/otra.png</code>)')
    const falta = htmlParaCelular(
      d.htmlDelChat('Va [La mochila](plugin:modelos/mochila) (`evidencia/no.png`).'),
    )
    expect(falta).toMatch(/La mochila \(<code>evidencia\/no\.png<\/code>\)/)
    expect(sinMarcas('Mira [La mochila](plugin:modelos/mochila)')).toBe('Mira La mochila')
  })
  it('sin captura, el botón solo; de un plugin que no está, con su carpeta; con código adentro, es texto', async () => {
    const d = await documentos().de(alfa)
    expect(d.htmlDelChat('[La nube](plugin:sonidos/nube)')).toMatch(
      /en-plugin"><button [^>]*>Ver La nube en sonidos</,
    )
    const html = d.htmlDelChat('[A<b>](<plugin:modelos/"onload=x%3Cscript%3Ealert(1)>)')
    expect(html).toContain('data-que="&quot;onload=x&lt;script&gt;alert(1)"')
    expect(html).not.toMatch(/<script|<b>/)
    // Mal escrita: ni tarjeta ni error; el mensaje se lee igual.
    expect(d.htmlDelChat('[A](plugin:modelos) sigue')).toMatch(/data-plugin="">A<\/a> sigue/)
  })
})

it('en una pregunta: la captura con su botón, sin repetirla; en el celular, la captura', async () => {
  const p = new Pendientes(new ArchivoBorradores(join(raiz, 'b.json')), () => 1, documentos())
  const r = await p.proyecto(alfa)
  if (r.tipo !== 'ok') throw new Error(r.mensaje)
  const q = r.pendientes.find((x) => x.codigo === 'Q-1')
  if (!q) throw new Error('falta Q-1')
  expect(q.citado.plugins).toMatchObject([
    {
      carpeta: 'modelos',
      que: 'mochila',
      nombre: 'La mochila',
      plugin: 'Modelos',
      captura: { ruta: 'docs/evidencia/mochila.png' },
    },
  ])
  expect(q.citado.capturas.map((c) => c.ruta)).toEqual(['docs/evidencia/otra.png'])
  const cel = citadoCelular(q, new Map())
  expect(cel?.capturas).toEqual(['docs/evidencia/mochila.png', 'docs/evidencia/otra.png'])
  expect(JSON.stringify(cel)).not.toContain('odelos')
  const enCelular = (x: typeof q) =>
    preguntaEntera({ ruta: alfa, nombre: 'Alfa' } as Parameters<typeof preguntaEntera>[0], x)
  expect(enCelular(q).contexto).toBe('La mochila, al lado de evidencia/otra.png.')
  const punto = 'Se ve [La mochila](<plugin:modelos/mochila>) (`evidencia/mochila.png`) entera'
  expect(enCelular({ ...q, puntos: [punto] }).puntos).toEqual(['Se ve La mochila entera'])
  expect(enCelular({ ...q, puntos: [punto.replace('mochila.png', 'no.png')] }).puntos).toEqual([
    'Se ve La mochila (evidencia/no.png) entera',
  ])
})

it('el control marca la mal escrita, sin captura, y del plugin que no está o no recibe; en una opción vale (T-401)', async () => {
  const r = ((await controlarProyecto(alfa)) ?? []).map((a) => a.texto).filter((t) => /plugin/.test(t))
  expect(r.filter((t) => t.startsWith('Q-1'))).toEqual([])
  const q2 = r.filter((t) => t.startsWith('Q-2'))
  expect(q2.filter((t) => /cita mal/.test(t))).toHaveLength(3)
  expect(q2.filter((t) => /sin su captura/.test(t))).toHaveLength(1)
  expect(q2.some((t) => /«La nube».*no está en/.test(t))).toBe(true)
  expect(q2.some((t) => /«Una vieja».*no recibe/.test(t))).toBe(true)
  expect(r.filter((t) => t.startsWith('Q-3'))).toEqual([expect.stringContaining('sin su captura')])
})

describe('cómo le llega al plugin', () => {
  const armar = async (contesta: (e: string) => Promise<ResultadoEvento>) => {
    const eventos: unknown[] = []
    const p = new Plugins({
      archivo: new ArchivoDePlugins(join(raiz, `${Math.random()}.json`)),
      leerFichas,
      gitDe: async () => ({ conGit: false }),
      alCambiar: () => {},
      alAviso: () => {},
      anfitrion: {
        evento: async (_p, e) => {
          eventos.push(e)
          const r = await contesta(e.evento)
          eventos.push(`fin ${e.evento}`)
          return r
        },
        visible: () => {},
        dormir: () => {},
        estaDespierto: () => true,
        recargar: () => false,
        adoptar: () => {},
      },
    })
    await p.lista(alfa)
    return { p, eventos }
  }
  it('después de que terminó de mostrarse, tal como está escrito', async () => {
    const { p, eventos } = await armar(async (e) => {
      if (e === 'mostrar') await new Promise((r) => setTimeout(r, 60))
      return { ok: true }
    })
    p.panelVisible(alfa, 'modelos', true)
    expect(await p.ver(alfa, 'modelos', '../<x>')).toBe('ok')
    expect(eventos).toEqual([
      { evento: 'mostrar' },
      'fin mostrar',
      { evento: 'ver', dato: { que: '../<x>' } },
      'fin ver',
    ])
  })
  it('dice si no lo recibe, si no lo tiene, si falló o si no está prendido', async () => {
    for (const ver of ['no-sabe', 'no-esta'] as const)
      expect(await (await armar(async () => ({ ok: true, ver }))).p.ver(alfa, 'modelos', 'x')).toBe(ver)
    const roto = await armar(async () => ({ ok: false, motivo: 'x' }))
    expect(await roto.p.ver(alfa, 'modelos', 'x')).toBe('fallo')
    // Si ya falló al mostrarse, no se le pide nada más: contaría dos fallas.
    const { p, eventos } = await armar(async () => ({ ok: false, motivo: 'x' }))
    p.panelVisible(alfa, 'modelos', true)
    expect(await p.ver(alfa, 'modelos', 'x')).toBe('fallo')
    expect(eventos).toHaveLength(2)
    await p.apagar(alfa, 'modelos')
    expect(await p.ver(alfa, 'modelos', 'x')).toBe('apagado')
    expect(await p.ver(alfa, 'no-hay', 'x')).toBe('apagado')
  })
})
